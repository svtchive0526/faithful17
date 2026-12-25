/* V827 — official bug reporting; separate from beta feedback. */
(()=>{
'use strict';
const URL_BASE='https://buygequemzjfqwstkjox.supabase.co';
const KEY='sb_publishable_-IAzA4aP5p0dBBotjw3Dfw_uCdgp4I7';
const RELEASE=Date.parse('2026-12-25T00:00:00+09:00');
const TABLE='shindo_bug_reports_v827';
const environments=['iOS Safari','안드로이드 삼성 인터넷','크롬','웨일','PC','기타'];
const categories=['게임 진행 및 분기','저장 및 불러오기','미니게임','대사 및 오탈자','이미지 및 사운드','화면 및 UI','기타'];
const statuses=['접수 완료','확인 중','수정 예정','수정 완료'];
const MAX_IMAGE=2*1024*1024;
const headers=(token)=>({'apikey':KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})});
const element=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt!=null)x.textContent=txt;if(cls)x.className=cls;return x};
const request=async(path,opts={})=>{const r=await fetch(URL_BASE+path,{cache:'no-store',...opts});if(!r.ok)throw Error('HTTP '+r.status);return r};
const readLocal=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
const safeInt=(value,min,max)=>/^[0-9]+$/.test(value||'')&&Number(value)>=min&&Number(value)<=max?Number(value):null;
// V843: the report captures the current timeline AND the previous ending/retry.
function readSession(k){try{return JSON.parse(sessionStorage.getItem(k)||'null')}catch(_){return null}}
const endingNames=new Set(['구원','도주','심판','탈출','결속','독고다이','결렬','객기','독실','통쾌','위반','형제','순직','복수','휴거','질시','광신도','몰락','미달','총살','오판','해고']);
function retryNote(){
 const e=readSession('svter_v843_last_ending'),r=readSession('svter_v843_last_retry');
 const validDay=n=>Number.isInteger(n)&&n>=1&&n<=13;
 const ending=x=>endingNames.has(x?.ending)?x.ending:'미확인';
 const police=x=>['예','아니오','미선택'].includes(x?.police)?x.police:'미확인';
 const parts=[];
 const progress=readLocal('shindo_story_progress_v37');
 const state=progress==='complete'?'완료':progress==null?'없음':window.SHINDO_hasStorySceneV859?.(Number(progress))===true?'유효':'미확인';
 const nav=performance.getEntriesByType?.('navigation')?.[0]?.type;
 const screenState=document.querySelector('#shindo-v859-recovery')?'저장 확인':document.querySelector('#shindo-vn.active')?'스토리':document.querySelector('#svter-lock.lock-visible')?'잠금화면':'메일/도입';
 parts.push('진행 기록: '+state+' / 시작 표시: '+(readLocal('shindo_story_started_v37')==='1'?'있음':'없음')+' / 화면: '+screenState+' / 접속: '+(['navigate','reload','back_forward'].includes(nav)?nav:'미확인'));
 if(e&&validDay(e.day))parts.push('최근 엔딩: '+ending(e)+' / '+e.day+'일차 / 경찰 접선: '+police(e));
 if(r&&validDay(r.day)&&validDay(r.toDay))parts.push('최근 복귀: '+ending(r)+' / '+r.day+'일차 → '+r.toDay+'일차 / 복귀 전 경찰 접선: '+police(r));
 return parts.length?'\n\n[자동 진단 정보]\n'+parts.join('\n'):'';
}
function metadata(){
 const idx=safeInt(readLocal('shindo_story_progress_v37'),0,1000000);
 const day=safeInt(readLocal('shindo_current_story_day_v109'),1,13);
 const script=[...document.scripts].find(x=>/\/story-v37\.js(?:\?|$)/.test(x.src));
 const choice=readLocal('shindo_seungkwan_truth_branch_v177');
 return {scene:idx,recorded_day:day,police_contact:readLocal('shindo_story_started_v37')==='1'?(choice==='1'?true:choice==='2'?false:null):null,version:(script?new URL(script.src).searchParams.get('v'):null)||'unknown',user_agent:navigator.userAgent.slice(0,1000),screen_size:screen.width+'x'+screen.height};
}
function field(label,control){const l=element('label',label,'br-label');l.append(control);return l}
function select(options,placeholder){const s=element('select');const o=element('option',placeholder);o.value='';o.disabled=true;o.selected=true;s.append(o);for(const v of options){const x=element('option',v);x.value=v;s.append(x)}return s}
function button(text,handler){const b=element('button',text);b.type='button';b.onclick=handler;return b}
function imageData(file){
 if(!file)return Promise.resolve(null);
 if(file.size>MAX_IMAGE||!['image/png','image/jpeg','image/webp'].includes(file.type))return Promise.reject(Error('PNG, JPG, WEBP 이미지(2MB 이하)만 첨부할 수 있습니다.'));
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(Error('이미지를 읽지 못했습니다.'));reader.readAsDataURL(file)});
}
const style=element('style');style.textContent=`
#shindo-bug-report{position:fixed;inset:0;z-index:2147483645;background:#f1f1f1;color:#171717;overflow:auto;overscroll-behavior:contain;font-family:Pretendard,-apple-system,BlinkMacSystemFont,'Noto Sans KR',sans-serif;letter-spacing:-.045em}
#shindo-bug-report[hidden]{display:none!important}
.br-wrap{width:min(680px,100%);padding:64px 24px 40px;margin:0 auto;box-sizing:border-box;font-family:Pretendard,-apple-system,BlinkMacSystemFont,'Noto Sans KR',sans-serif;color:#171717;letter-spacing:-.045em}
.br-wrap h1{font-size:clamp(26px,4vw,38px);font-weight:850;text-align:center;margin:0 0 26px}
.br-form{display:grid;gap:18px}
.br-label{display:grid;gap:7px;font-size:15px;font-weight:700}
.br-wrap select,.br-wrap input,.br-wrap textarea{box-sizing:border-box;width:100%;border:1px solid #b7c7be;border-radius:10px;padding:12px 14px;font:inherit;font-size:16px;color:#171717;background:#fff;min-height:46px;letter-spacing:inherit}
.br-wrap textarea{resize:vertical;min-height:140px;line-height:1.55}
.br-wrap input[type=file]{font-size:14px}
.br-wrap button{font:inherit;font-size:16px;font-weight:750;border:1px solid #819e85;border-radius:10px;background:#fff;color:#006236;padding:12px 18px;cursor:pointer}
.br-wrap button.br-primary{background:#006236;color:white;border-color:#006236}
.br-wrap button:disabled{opacity:.55;cursor:wait}
.br-note,.br-status{font-size:14px;color:#666;line-height:1.5;white-space:pre-wrap}
.br-status{min-height:20px}
.br-actions{display:flex;gap:8px;flex-wrap:wrap}
.br-card{background:#fff;border:1px solid #d4ddd5;border-radius:12px;padding:16px;margin:14px 0;overflow-wrap:anywhere}
.br-card p{white-space:pre-wrap}
.br-card img{max-width:100%;max-height:500px;object-fit:contain;display:block;margin:12px auto}
.br-card h2{font-size:18px;margin-top:0}
@media(max-width:600px){.br-wrap{padding:45px 20px 28px}}
`;document.head.append(style);
function installReport(){
 const previous=window.SHINDO_openFeedback;
 const box=element('section');box.id='shindo-bug-report';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','버그 제보');
 const wrap=element('div',null,'br-wrap');wrap.append(element('h1','버그 제보'));
 const form=element('form',null,'br-form');
 const env=select(environments,'이용환경을 선택해주세요.'),cat=select(categories,'오류 유형을 선택해주세요.'),day=select([...Array.from({length:13},(_,i)=>(i+1)+'일차'),'기타 / 기억나지 않음'],'발생 일차를 선택해주세요.');
 env.required=true;cat.required=true;
 const msg=element('textarea');msg.required=true;msg.maxLength=3000;msg.placeholder='오류가 발생한 상황을 자세히 작성해주세요.';
 const file=element('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';
 const submit=element('button','제보하기','br-primary');submit.type='submit';
 const status=element('div',null,'br-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 let lastFocus=null,priorOverflow='',context=null,busy=false,diagnostic='';
 function close(){if(busy)return;box.hidden=true;document.documentElement.style.overflow=priorOverflow;lastFocus?.focus?.({preventScroll:true});}
 form.append(field('이용환경 (필수)',env),field('오류 유형 (필수)',cat),field('발생 일차',day),field('오류 내용 (필수)',msg),field('스크린샷 첨부 (선택 · 2MB 이하)',file),element('p','제보 및 첨부 이미지는 관리자만 열람할 수 있습니다. 개인정보나 비밀번호는 입력하지 마세요.','br-note'),submit,button('게임으로 돌아가기',close),status);
 wrap.append(form);box.append(wrap);document.body.append(box);
 function open(){if(Date.now()<RELEASE){previous?.();return}if(!box.hidden)return;context=metadata();diagnostic=retryNote();msg.maxLength=3000-diagnostic.length;lastFocus=document.activeElement;priorOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';box.hidden=false;status.textContent='';if(!day.value&&context.recorded_day)day.value=context.recorded_day+'일차';env.focus({preventScroll:true})}
 form.onsubmit=async e=>{e.preventDefault();if(busy)return;const message=msg.value.trim();if(message.length+diagnostic.length>3000){status.textContent='자동 진단 정보를 포함해 오류 내용이 너무 깁니다. 내용을 줄여주세요.';msg.focus();return}const content=message+diagnostic;if(!message){status.textContent='오류 내용을 입력해주세요.';msg.focus();return}if(Date.now()<RELEASE)return;busy=true;submit.disabled=true;status.textContent='제보를 전송하고 있습니다.';
 try{const attachment=await imageData(file.files[0]);const payload={environment:env.value,category:cat.value,reported_day:day.value||null,content,attachment,...context};await request('/rest/v1/'+TABLE,{method:'POST',headers:{...headers(),'Prefer':'return=minimal'},body:JSON.stringify(payload)});form.reset();status.textContent='제보가 접수되었습니다. 감사합니다.'}catch(e){status.textContent=e.message.startsWith('HTTP')?'제보를 전송하지 못했습니다. 잠시 후 다시 시도해주세요.':e.message}finally{submit.disabled=false;busy=false}};
 // Capture input keys without letting global story shortcuts advance the game.
 document.addEventListener('keydown',e=>{if(!box.hidden){if(e.key==='Escape'){e.preventDefault();close()}e.stopPropagation()}},true);
 window.SHINDO_openFeedback=open;
 function labels(root){if(Date.now()<RELEASE)return;if(!root)return;const list=[];const selector='button,a,[role=button],#shindo-inv-content .inv-muted';if(root.nodeType===1&&root.matches(selector))list.push(root);if(root.querySelectorAll)list.push(...root.querySelectorAll(selector));for(const n of list){const txt=n.textContent.trim();if(['피드백','피드백 하기','피드백 남기기','피드백 화면 바로가기','피드백 페이지','피드백 페이지 열기','베타 피드백'].includes(txt))n.textContent=txt==='피드백 화면 바로가기'?'버그 제보 화면 바로가기':txt==='피드백 페이지 열기'?'버그 제보 페이지 열기':'버그 제보';else if(txt==='기존 베타테스트 피드백 페이지로 이동합니다. 진행 중인 게임 기록은 유지됩니다.')n.textContent='버그 제보 페이지로 이동합니다. 제보 내용은 관리자만 열람할 수 있으며 진행 중인 게임 기록은 유지됩니다.';else if(txt==='현재 피드백 페이지를 열 수 없습니다.')n.textContent='현재 버그 제보 페이지를 열 수 없습니다.'}}
 const observer=new MutationObserver(records=>{if(Date.now()<RELEASE)return;for(const rec of records){if(rec.type==='characterData'){labels(rec.target.parentElement);continue}for(const n of rec.addedNodes)labels(n)}});
 observer.observe(document.body,{childList:true,subtree:true,characterData:true});labels(document.body);
 const delay=RELEASE-Date.now();if(delay>0&&delay<2147483647)setTimeout(()=>{if(document.getElementById('shindo-feedback')?.classList.contains('sf-open')){document.getElementById('sf-return')?.click();open()}labels(document.body)},delay+50);
}
function installAdmin(root){
 let token=null,sessionVersion=0,offset=0;const limit=25;
 const form=element('form',null,'br-form'),email=element('input'),password=element('input');email.type='email';email.autocomplete='username';email.required=true;password.type='password';password.autocomplete='current-password';password.required=true;
 const login=element('button','관리자 로그인','br-primary');login.type='submit';const status=element('div',null,'br-status');status.setAttribute('role','status');
 const auth=element('div'),list=element('div'),nav=element('div',null,'br-actions');auth.hidden=true;
 form.append(field('이메일',email),field('비밀번호',password),login);root.append(form,status,auth,list,nav);
 function logout(){token=null;sessionVersion++;offset=0;form.hidden=false;auth.hidden=true;list.replaceChildren();nav.replaceChildren();password.value='';status.textContent='로그아웃되었습니다.'}
 const fetchRows=async()=>{const t=token,version=sessionVersion;if(!t)return;list.replaceChildren();nav.replaceChildren();status.textContent='불러오는 중...';try{
 const params='select=id,created_at,environment,category,reported_day,content,status,scene,recorded_day,police_contact,version,user_agent,screen_size,has_attachment&order=created_at.desc,id.desc&limit='+limit+'&offset='+offset;
 const rows=await(await request('/rest/v1/'+TABLE+'?'+params,{headers:headers(t)})).json();if(version!==sessionVersion)return;status.textContent=rows.length?'제보 '+(offset+1)+'~'+(offset+rows.length)+'건':'등록된 제보가 없습니다.';
 for(const row of rows){const card=element('article',null,'br-card');card.append(element('h2',row.category+' · '+row.environment),element('div',new Date(row.created_at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})+' / '+row.status,'br-note'),element('p',row.content),element('div','제보 일차: '+(row.reported_day||'-')+' / 기록 일차: '+(row.recorded_day??'-')+' / 장면: '+(row.scene??'-')+' / 경찰 접선: '+(row.police_contact==null?'미선택 / 미확인':row.police_contact?'예':'아니오')+' / 버전: '+row.version+' / 화면: '+row.screen_size+'\n'+row.user_agent,'br-note'));
 const state=select(statuses,'처리 상태');state.value=row.status;state.onchange=async()=>{try{await request('/rest/v1/'+TABLE+'?id=eq.'+encodeURIComponent(row.id),{method:'PATCH',headers:{...headers(t),Prefer:'return=minimal'},body:JSON.stringify({status:state.value})});if(version===sessionVersion)status.textContent='처리 상태를 변경했습니다.'}catch(_){state.value=row.status;status.textContent='상태 변경 실패. 다시 로그인해주세요.'}};card.append(field('처리 상태',state));
 if(row.has_attachment){const show=button('첨부 이미지 보기',async()=>{show.disabled=true;try{const data=await(await request('/rest/v1/'+TABLE+'?select=attachment&id=eq.'+encodeURIComponent(row.id),{headers:headers(t)})).json();const img=data[0]?.attachment;if(version!==sessionVersion)return;if(!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(img||''))throw Error();const pic=element('img');pic.alt='제보 스크린샷';pic.src=img;show.replaceWith(pic)}catch(_){show.disabled=false;status.textContent='첨부 이미지를 불러오지 못했습니다.'}});card.append(show)}
 card.append(button('제보 삭제',async()=>{if(!confirm('이 제보를 삭제할까요?'))return;try{await request('/rest/v1/'+TABLE+'?id=eq.'+encodeURIComponent(row.id),{method:'DELETE',headers:headers(t)});if(version===sessionVersion)fetchRows()}catch(_){status.textContent='삭제 실패. 다시 로그인해주세요.'}}));list.append(card)}
 if(offset>0)nav.append(button('이전',()=>{offset=Math.max(0,offset-limit);fetchRows()}));if(rows.length===limit)nav.append(button('다음',()=>{offset+=limit;fetchRows()}));
 }catch(e){if(version!==sessionVersion)return;status.textContent='조회에 실패했습니다. 관리자 권한 및 SQL 설정을 확인해주세요.';if(e.message==='HTTP 401')logout()}};
 auth.append(button('새로고침',()=>fetchRows()),button('로그아웃',logout));
 form.onsubmit=async e=>{e.preventDefault();login.disabled=true;status.textContent='로그인 중...';try{const data=await(await request('/auth/v1/token?grant_type=password',{method:'POST',headers:headers(),body:JSON.stringify({email:email.value.trim(),password:password.value})})).json();password.value='';const access=data.access_token;if(!access)throw Error();const role=await(await request('/rest/v1/rpc/shindo_bug_is_admin_v827',{method:'POST',headers:headers(access),body:'{}'})).json();if(role!==true)throw Error('not admin');token=access;sessionVersion++;form.hidden=true;auth.hidden=false;offset=0;await fetchRows()}catch(_){token=null;password.value='';status.textContent='로그인 또는 관리자 권한 확인에 실패했습니다.'}finally{login.disabled=false}}
}
const admin=document.getElementById('shindo-bug-admin');if(admin)installAdmin(admin);else installReport();
})();