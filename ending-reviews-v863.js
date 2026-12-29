(()=>{
'use strict';
const BASE='https://buygequemzjfqwstkjox.supabase.co';
const KEY='sb_publishable_-IAzA4aP5p0dBBotjw3Dfw_uCdgp4I7';
const TABLE='shindo_ending_reviews_v863';
const ENDINGS=[
 ['salvation','구원','story-illustrations/ending-good-limbo-psycho.png'],
 ['flight','도주','story-illustrations/ending-joshua-v643.png'],
 ['judgment','심판','story-illustrations/ending-good-judgment-v854.webp'],
 ['escape','탈출','story-illustrations/ending-good-judgment.png'],
 ['gyeolsok','결속','story-illustrations/ending-gyeolsok-seungcheol.png'],
 ['dogodai','독고다이',''],
 ['gyeollyeol','결렬','story-backgrounds/bg-junhui-ending.png'],
 ['gaekgi','객기','story-illustrations/soonyoung-ending-v687.png'],
 ['doksil','독실','story-illustrations/ending-doksil-v864.png'],
 ['tongkwae','통쾌','story-illustrations/ending-tongkwae.png'],
 ['wiban','위반','story-illustrations/ending-wiban-art.png'],
 ['hyungje','형제','story-illustrations/ending-hyungje-minghao.png'],
 ['sunjik','순직','story-illustrations/ending-seokmin.png'],
 ['revenge','복수','story-illustrations/ending-seungkwan-v524.png'],
 ['rapture','휴거','story-illustrations/ending-hansol-v528.png'],
 ['jilsi','질시','story-illustrations/ending-chan-jilsi.png'],
 ['fanatic','광신도','story-illustrations/ending-fanatic-v653.png'],
 ['mollak','몰락','story-illustrations/ending-jeonghan-v504.png'],
 ['shortfall','미달','story-illustrations/ending-bad-v637.png'],
 ['gunshot','총살',''],
 ['opan','오판',''],
 ['haego','해고','story-illustrations/ending-haego-v797.webp']
].map(([id,name,art])=>({id,name,art}));
const GAME={id:"game",name:"게임 후기",art:""};
const byId=Object.assign(Object.create(null),Object.fromEntries([GAME,...ENDINGS].map(x=>[x.id,x])));
const $=id=>document.getElementById(id);
function el(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x}
function formatDate(value){const date=new Date(value);return Number.isFinite(date.getTime())?date.toLocaleString('ko-KR',{timeZone:'Asia/Seoul'}):'시각 미확인'}
async function api(path,{method='GET',body,token,prefer,timeout=20000}={}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
 try{
  const headers={apikey:KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(prefer?{Prefer:prefer}:{})};
  const res=await fetch(BASE+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
  if(!res.ok){const e=new Error('HTTP '+res.status);e.status=res.status;try{const data=await res.json();const code=data?.error_code||data?.code;if(typeof code==='string'&&/^[a-zA-Z0-9_]{1,60}$/.test(code))e.code=code}catch(_){}throw e}
  const raw=await res.text();return raw?JSON.parse(raw):null;
 }finally{clearTimeout(timer)}
}
function revealControl(entry,onReveal){
 const control=el('span','art-reveal','일러스트 표시(스포일러)');
 control.setAttribute('role','button');control.tabIndex=0;control.setAttribute('aria-label',entry.name+' 엔딩 일러스트 표시');
 const reveal=e=>{e.stopPropagation();onReveal()};
 control.addEventListener('click',reveal);
 control.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();reveal(e)}});
 return control;
}
function appendArt(host,entry,revealed=false,onReveal=()=>{}){
 host.replaceChildren();
 if(!revealed){
  host.append(el('div','text-art',entry.name));
  if(entry.art)host.append(revealControl(entry,onReveal));
  return;
 }
 const img=document.createElement('img');img.alt=entry.name+' 엔딩 일러스트';img.loading='lazy';img.decoding='async';
 img.onerror=()=>{host.replaceChildren(el('div','text-art',entry.name))};
 img.src=entry.art;host.append(img);
}
function initPublic(){
 const grid=$('ending-grid'),selected=$('selected-preview'),selectedArt=$('selected-art'),selectedName=$('selected-name'),selectedHelper=$('selected-helper'),form=$('review-form'),content=$('review-content'),spoiler=$('review-spoiler'),submit=$('submit-review'),formStatus=$('form-status'),list=$('public-review-list'),listTitle=$('public-review-title');
 const gameTab=$('game-review-tab'),endingTab=$('ending-review-tab'),gallery=$('ending-gallery');
 let selectedId=null,lastEndingId=null,busy=false,publicRows=[],requestVersion=0;
 const drafts=new Map();
 function renderCards(){
  for(const entry of ENDINGS){
   const card=el('button','ending-card');card.type='button';card.dataset.endingId=entry.id;card.setAttribute('aria-pressed','false');
   const fig=el('figure');appendArt(fig,entry,false,()=>appendArt(fig,entry,true));card.append(fig,el('strong','',entry.name));
   card.addEventListener('click',()=>select(entry.id,true));grid.append(card);
  }
 }
 function renderPublic(){
  list.replaceChildren();
  listTitle.textContent=selectedId===GAME.id?'전체공개 게임 후기':selectedId?byId[selectedId].name+' 전체공개 후기':'전체공개 엔딩 후기';
  if(!publicRows.length){list.append(el('p','empty','아직 공개된 후기가 없습니다.'));return}
  for(const row of publicRows){
   const item=el('article','review-item'),meta=el('div','review-meta'),date=el('span','',formatDate(row.created_at));
   const details=el('div','review-meta-main');if(!selectedId&&byId[row.ending_id])details.append(el('strong','review-category',byId[row.ending_id].name));details.append(date);meta.append(details);
   if(row.spoiler)meta.append(el('span','spoiler','스포일러 포함'));
   const reviewText=el('div','review-text',String(row.content||''));
   if(row.spoiler){
    reviewText.classList.add('is-spoiler');reviewText.setAttribute('aria-hidden','true');
    const reveal=el('button','spoiler-reveal','스포일러 보기');reveal.type='button';
    reveal.setAttribute('aria-label','스포일러 포함 후기 본문 보기');
    reveal.addEventListener('click',()=>{reviewText.classList.remove('is-spoiler');reviewText.removeAttribute('aria-hidden');reveal.remove();});
    item.append(meta,reviewText,reveal);
   }else item.append(meta,reviewText);
   list.append(item);
  }
 }
 function saveDraft(){if(selectedId)drafts.set(selectedId,{text:content.value,spoiler:spoiler.checked});}
 function select(id,scroll=false){
  if(busy||id!==null&&!byId[id])return;
  saveDraft();selectedId=id;const entry=id?byId[id]:null,game=id===GAME.id;
  if(id&&!game)lastEndingId=id;
  gameTab?.setAttribute('aria-pressed',String(game));endingTab?.setAttribute('aria-pressed',String(!game));
  if(gallery)gallery.hidden=game;
  grid.querySelectorAll('.ending-card').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.endingId===id)));
  selected.hidden=!entry;
  if(entry){
   if(game){selectedArt.replaceChildren();selectedArt.hidden=true;selectedName.textContent='신도(神道) 게임 후기';}
   else{selectedArt.hidden=false;appendArt(selectedArt,entry,false,()=>appendArt(selectedArt,entry,true));selectedName.textContent=entry.name;}
   if(selectedHelper)selectedHelper.textContent=game?'신도 전체에 대한 후기를 남겨주세요. 닉네임은 저장하지 않습니다.':'이 엔딩에 대한 후기를 남겨주세요. 닉네임은 저장하지 않습니다.';
   content.placeholder=game?'신도 전체를 플레이하며 느낀 점, 스토리·연출·캐릭터에 대한 감상을 자유롭게 적어주세요.':'엔딩을 본 뒤의 감상, 해석, 인상 깊었던 장면을 적어주세요.';
   const draft=drafts.get(id);content.value=draft?.text||'';spoiler.checked=!!draft?.spoiler;
   form.hidden=false;formStatus.textContent='';formStatus.className='status';
  }
  publicRows=[];renderPublic();list.replaceChildren(el('p','empty','불러오는 중…'));void loadPublic();
  if(entry&&scroll)selected.scrollIntoView({behavior:'smooth',block:'start'});
 }
 async function loadPublic(){
  const id=selectedId,version=++requestVersion;
  try{
   const q=new URLSearchParams({select:'ending_id,content,spoiler,created_at',status:'eq.public',ending_id:id?'eq.'+id:'neq.'+GAME.id,order:'created_at.desc',limit:'200'});
   const rows=await api('/rest/v1/'+TABLE+'?'+q);if(version!==requestVersion||id!==selectedId)return;
   if(!Array.isArray(rows))throw Error('Invalid response');
   publicRows=rows.filter(row=>id?row.ending_id===id:row.ending_id!==GAME.id);renderPublic();
  }catch(_){if(version!==requestVersion||id!==selectedId)return;publicRows=[];list.replaceChildren(el('p','empty','공개 후기를 불러오지 못했습니다.'))}
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  const text=content.value.trim(),id=selectedId;if(!id){formStatus.textContent='먼저 후기 종류 또는 엔딩을 선택해주세요.';return}
  if(text.length<1||text.length>2000){formStatus.textContent='후기를 1~2,000자로 입력해주세요.';formStatus.className='status error';content.focus();return}
  busy=true;submit.disabled=true;content.disabled=spoiler.disabled=true;if(gameTab)gameTab.disabled=true;if(endingTab)endingTab.disabled=true;
  submit.textContent='접수 중…';formStatus.className='status';formStatus.textContent='';
  try{
   await api('/rest/v1/'+TABLE,{method:'POST',body:{ending_id:id,content:text,spoiler:!!spoiler.checked},prefer:'return=minimal'});
   drafts.delete(id);content.value='';spoiler.checked=false;formStatus.textContent='후기가 접수됐습니다. 현재는 관리자공개 상태이며, 검토 후 전체공개될 수 있습니다.';
  }catch(err){formStatus.className='status error';formStatus.textContent=id===GAME.id&&err.code==='23514'?'게임 후기 접수를 준비 중입니다. 잠시 후 다시 시도해주세요.':err.name==='AbortError'?'응답을 확인하지 못했습니다. 잠시 후 다시 시도해주세요.':'후기 접수에 실패했습니다. 잠시 후 다시 시도해주세요.'}
  finally{busy=false;submit.disabled=false;content.disabled=spoiler.disabled=false;if(gameTab)gameTab.disabled=false;if(endingTab)endingTab.disabled=false;submit.textContent='후기 접수하기'}
 });
 renderCards();
 gameTab?.addEventListener('click',()=>select(GAME.id));
 endingTab?.addEventListener('click',()=>select(lastEndingId));
 const initial=new URLSearchParams(location.search).get('ending');if(byId[initial]&&(initial!==GAME.id||gameTab))select(initial,initial!==GAME.id);else select(null);
 window.addEventListener('focus',()=>void loadPublic());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void loadPublic()});
}
function initAdmin(){
 const loginForm=$('login-form'),loginPanel=$('login-panel'),adminPanel=$('admin-panel'),email=$('email'),password=$('password'),loginButton=$('login-button'),status=$('admin-status'),list=$('review-list'),refresh=$('refresh'),logout=$('logout'),statusFilter=$('status-filter'),endingFilter=$('ending-filter'),prev=$('prev'),next=$('next'),pageNumber=$('page-number');
 let token=null,epoch=0,page=0,busy=false,deleting=false,pendingPage=null;const size=25;
 function setStatus(text,error=false){status.textContent=text;status.className='status'+(error?' error':'');status.hidden=!text}
 async function readRetry(path,options){try{return await api(path,{...options,timeout:60000})}catch(err){if(err.name!=='AbortError'&&!(err instanceof TypeError)&&![502,503,504].includes(err.status))throw err;return api(path,{...options,timeout:60000})}}
 async function isAdmin(access){return readRetry('/rest/v1/rpc/shindo_ending_reviews_is_admin_v863',{method:'POST',body:{},token:access})}
 function reset(message='',error=false){epoch++;token=null;page=0;busy=false;deleting=false;pendingPage=null;loginPanel.hidden=false;adminPanel.hidden=true;list.replaceChildren();setStatus(message,error);password.value='';loginButton.disabled=false}
 function render(rows){
  list.replaceChildren();if(!rows.length){list.append(el('p','empty',page?'이 페이지에 후기가 없습니다.':'아직 접수된 후기가 없습니다.'));return}
  for(const row of rows){
   const entry=byId[row.ending_id]||{name:row.ending_id||'미기록'},card=el('article','admin-card'),head=el('div','admin-card-header'),title=el('h2','',entry.name),meta=el('div','admin-meta',formatDate(row.created_at)+' · '+(row.spoiler?'스포일러 포함':'스포일러 없음'));
   head.append(title,meta);card.append(head,el('p','admin-text',String(row.content||'')));
   const actions=el('div','admin-actions'),label=el('label','', '상태'),select=document.createElement('select'),save=el('button','secondary','상태 저장'),remove=el('button','secondary admin-delete','삭제'),note=el('span','save-status');
   note.setAttribute('role','status');
   for(const [value,name] of [['admin_only','관리자공개'],['public','전체공개'],['hidden','보류']]){const option=new Option(name,value);option.selected=value===row.status;select.append(option)}
   save.type='button';save.addEventListener('click',async()=>{if(!token||busy||deleting||save.disabled)return;save.disabled=true;remove.disabled=true;note.textContent='저장 중…';try{const updated=await api('/rest/v1/'+TABLE+'?id=eq.'+encodeURIComponent(row.id),{method:'PATCH',body:{status:select.value,reviewed_at:new Date().toISOString()},token,prefer:'return=representation'});if(!Array.isArray(updated)||updated[0]?.status!==select.value)throw Error('Status update was not confirmed');note.textContent='저장 완료';await load(page)}catch(_){note.textContent='저장 실패'}finally{save.disabled=false;remove.disabled=false}});
   remove.type='button';remove.setAttribute('aria-label',entry.name+' 후기 삭제');
   remove.addEventListener('click',async()=>{
    if(!token||busy||deleting||save.disabled||remove.disabled)return;
    if(typeof row.id!=='string'||!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(row.id)){note.textContent='잘못된 후기 ID입니다.';return}
    if(!window.confirm('이 후기를 삭제할까요? 삭제한 후기는 복구할 수 없습니다.'))return;
    const access=token,version=epoch,target=page>0&&rows.length===1?page-1:page;
    deleting=true;remove.disabled=true;save.disabled=true;select.disabled=true;note.textContent='삭제 중…';let deleted=false;
    try{
     const allowed=await isAdmin(access);if(version!==epoch)return;
     if(allowed!==true){reset('관리자 권한을 확인할 수 없습니다.',true);return}
     const result=await api('/rest/v1/'+TABLE+'?id=eq.'+encodeURIComponent(row.id)+'&select=id',{method:'DELETE',token:access,prefer:'return=representation'});
     if(version!==epoch)return;
     if(!Array.isArray(result)||result.length!==1||result[0]?.id!==row.id)throw new Error('Delete not confirmed');
     deleted=true;note.textContent='삭제 완료';
    }catch(err){
     if(version!==epoch)return;
     if(err.status===401){reset('로그인 세션이 만료됐습니다. 다시 로그인해주세요.',true);return}
     note.textContent=err.status===403?'삭제 권한을 확인해주세요.': '삭제 결과를 확인하지 못했습니다. 새로고침 후 확인해주세요.';
    }finally{
     if(version===epoch){deleting=false;remove.disabled=false;save.disabled=false;select.disabled=false;const queued=pendingPage;pendingPage=null;if(deleted||queued!==null)await load(queued??target,false,deleted)}
    }
   });
   label.append(select);actions.append(label,save,remove,note);card.append(actions);list.append(card);
  }
 }
 async function load(target=page,verified=false,deletedNotice=false){
  if(!token)return;if(busy||deleting){pendingPage=target;return}const access=token,version=epoch;busy=true;refresh.disabled=true;prev.disabled=true;next.disabled=true;list.replaceChildren();setStatus('후기를 불러오는 중…');
  try{
   if(!verified&&await isAdmin(access)!==true){reset('관리자 권한을 확인할 수 없습니다.',true);return}
   const params={select:'id,created_at,ending_id,content,spoiler,status,reviewed_at',order:'created_at.desc,id.desc',limit:String(size+1),offset:String(target*size)};
   if(statusFilter.value)params.status='eq.'+statusFilter.value;if(endingFilter.value)params.ending_id=endingFilter.value==='__endings'?'neq.'+GAME.id:'eq.'+endingFilter.value;
   const q=new URLSearchParams(params),rows=await readRetry('/rest/v1/'+TABLE+'?'+q,{token:access});if(version!==epoch)return;
   if(!Array.isArray(rows))throw Error('Invalid response');const shown=rows.slice(0,size);page=target;render(shown);setStatus([deletedNotice?'후기 1건 삭제 완료':'',shown.length?(page*size+1)+'~'+(page*size+shown.length)+'번째 후기':''].filter(Boolean).join(' · '));
   pageNumber.textContent=(page+1)+' 페이지';prev.disabled=page===0;next.disabled=rows.length<=size;
  }catch(err){if(version!==epoch)return;if(err.status===401||err.status===403){reset('로그인 세션 또는 관리자 권한이 만료됐습니다.',true);return}setStatus(err.name==='AbortError'?'서버 응답 시간이 초과되었습니다. 새로고침해주세요.':err.status?'후기 조회 실패 (HTTP '+err.status+(err.code?' / '+err.code:'')+').':err instanceof TypeError?'서버 연결 또는 화면 처리 오류가 발생했습니다.':'후기 처리 중 오류가 발생했습니다.',true)}
  finally{if(version===epoch){busy=false;refresh.disabled=false;if(pendingPage!==null){const queued=pendingPage;pendingPage=null;void load(queued)}}}
 }
 function loginError(stage,err){
  const label=stage==='auth'?'계정 인증':'관리자 권한 확인';
  if(err.name==='AbortError')return label+' 서버 응답 시간이 초과되었습니다. 잠시 후 다시 시도해주세요.';
  if(err.status===429)return label+' 요청이 너무 많습니다. 잠시 후 다시 시도해주세요. (HTTP 429)';
  if(err.status)return label+' 실패 (HTTP '+err.status+(err.code?' / '+err.code:'')+').';
  if(err instanceof TypeError)return label+' 서버에 연결하지 못했습니다.';
  return label+' 중 오류가 발생했습니다.';
 }
 loginForm.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;busy=true;loginButton.disabled=true;
  setStatus('계정 인증 중…');const version=++epoch;let access,stage='auth';
  try{
   const r=await api('/auth/v1/token?grant_type=password',{method:'POST',body:{email:email.value.trim(),password:password.value},timeout:60000});
   if(version!==epoch)return;access=r?.access_token;password.value='';
   if(!access){reset('계정 인증 응답에 로그인 토큰이 없습니다.',true);return}
   stage='admin';setStatus('계정 인증 완료 · 관리자 권한 확인 중…');
   const allowed=await isAdmin(access);if(version!==epoch)return;
   if(allowed!==true){reset('계정 인증은 성공했지만 관리자 권한이 확인되지 않았습니다.',true);void api('/auth/v1/logout?scope=local',{method:'POST',token:access}).catch(()=>{});return}
   token=access;loginPanel.hidden=true;adminPanel.hidden=false;busy=false;await load(0,true);
  }catch(err){if(version!==epoch)return;reset(loginError(stage,err),true);if(access)void api('/auth/v1/logout?scope=local',{method:'POST',token:access}).catch(()=>{})}
 });
 refresh.addEventListener('click',()=>load(0));statusFilter.addEventListener('change',()=>load(0));endingFilter.addEventListener('change',()=>load(0));prev.addEventListener('click',()=>{if(page>0)load(page-1)});next.addEventListener('click',()=>load(page+1));logout.addEventListener('click',()=>{const access=token;reset('로그아웃되었습니다.');if(access)void api('/auth/v1/logout?scope=local',{method:'POST',token:access}).catch(()=>{});email.focus()});
 for(const entry of [GAME,...ENDINGS])endingFilter.append(new Option(entry.name,entry.id));
}
if(document.body.dataset.page==='ending-reviews')initPublic();else if(document.body.dataset.page==='ending-reviews-admin')initAdmin();
})();