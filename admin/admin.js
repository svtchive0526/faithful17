'use strict';
const BASE='https://buygequemzjfqwstkjox.supabase.co', KEY='sb_publishable_-IAzA4aP5p0dBBotjw3Dfw_uCdgp4I7';
const endings={salvation:'구원',flight:'도주',judgment:'심판',escape:'탈출',gyeolsok:'결속',dogodai:'독고다이',gyeollyeol:'결렬',gaekgi:'객기',doksil:'독실',tongkwae:'통쾌',wiban:'위반',hyungje:'형제',sunjik:'순직',revenge:'복수',rapture:'휴거',jilsi:'질시',fanatic:'광신도',mollak:'몰락',shortfall:'미달',gunshot:'총살',opan:'오판',haego:'해고'};
const evidence={'missing-bracelet':'실종자의 팔찌','destroyed-document-1':'파기된 문서 1','destroyed-document-2':'파기된 문서 2','destroyed-document-3':'파기된 문서 3','destroyed-document-4':'파기된 문서 4','believer-register':'신도 관리 명부','accounting-ledger':'회계 장부','burner-phone':'공기계','leader-room-recording':'교주실 대화 녹음','escape-route':'탈출로'};
const ordinary={'old-notebook':'낡은 수첩','counseling-log':'상담일지','movie-poster-file':'포스터가 수집된 파일','vintage-sticker':'빈티지 스타일의 스티커','picture-diary':'그림일기','burner-phone-messages':'공기계의 문자 내역','priest-ordination-video':'사제 서임식 후의 영상'};
const $=id=>document.getElementById(id), n=x=>Number(x)||0, fmt=x=>n(x).toLocaleString('ko-KR'), ratio=(x,t)=>t?(100*x/t).toFixed(2)+'%':'—';
let token=null,stats=null,page=0,loading=false,sessionEpoch=0;
function el(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x}
async function post(path,body,auth){const controller=new AbortController(),time=setTimeout(()=>controller.abort(),60000);try{const r=await fetch(BASE+path,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},body:JSON.stringify(body),signal:controller.signal,cache:'no-store'});if(!r.ok){const err=new Error('HTTP '+r.status);err.status=r.status;try{const detail=await r.json();err.code=detail.code}catch(_){}throw err}return await r.json()}finally{clearTimeout(time)}}
function row(label,count,total){const d=el('div','row'),name=el('span','name',label),bar=el('div','track'),fill=el('div','fill'),number=el('span','num',ratio(count,total));fill.style.width=(total?Math.max(0,Math.min(100,count/total*100)):0)+'%';bar.append(fill);number.append(el('small','',fmt(count)+'건'));d.append(name,bar,number);return d}
function metric(label,value,unit){const d=el('div','metric');d.append(el('p','',label));const val=el('span','value',value);val.append(el('span','unit',unit));d.append(val);return d}
function rows(target,labels,counts,total,sort=false){const list=Object.entries(labels);if(sort)list.sort((a,b)=>n(counts[b[0]])-n(counts[a[0]]));$(target).replaceChildren(...list.map(([id,name])=>row(name,n(counts[id]),total)))}
function histogram(id,data,total,max){const map=new Map((data||[]).map(x=>[n(x.size),n(x.count)]));$(id).replaceChildren(...Array.from({length:max+1},(_,i)=>row(i+'개',map.get(i)||0,total)))}
function render(){const total=n(stats.ending?.total),items=n(stats.item_total),mean=(stats.histogram||[]).reduce((a,x)=>a+n(x.size)*n(x.count),0);$('metrics').replaceChildren(metric('전체 엔딩 도달',fmt(total),'건'),metric('전체 선택 기록',fmt(stats.choice_total),'건'),metric('평균 보유 증거',items?(mean/items).toFixed(2):'—','개'),metric('아이템 집계 완료',fmt(items),'건'));rows('endRows',endings,stats.ending?.counts||{},total,true);histogram('hist',stats.histogram,items,10);histogram('ordinaryHist',stats.ordinary_histogram,items,7);rows('evidence',evidence,stats.evidence||{},items);rows('ordinary',ordinary,stats.ordinary||{},items);renderChoices()}
function renderChoices(){if(!stats||!stats.choicesLoaded)return;const day=$('day').value,q=$('search').value.trim().toLowerCase();const filtered=(stats.choices||[]).filter(x=>(!day||String(x.day)===day)&&(!q||[x.question,...(x.answers||[]).map(a=>a.answer)].join(' ').toLowerCase().includes(q)));const size=20;page=Math.min(page,Math.max(0,Math.ceil(filtered.length/size)-1));const target=$('choiceList');target.replaceChildren();if(!filtered.length)target.append(el('p','empty','표시할 선택 기록이 없습니다.'));for(const g of filtered.slice(page*size,(page+1)*size)){const card=el('article','question');card.append(el('div','meta',g.day+'일차 · 장면 '+g.scene+' · '+fmt(g.total)+'건'),el('h3','',g.question));const r=el('div','rows');for(const a of g.answers||[])r.append(row(a.answer,n(a.count),n(g.total)));card.append(r);target.append(card)}$('pagination').hidden=filtered.length<=size;$('prev').disabled=page===0;$('next').disabled=(page+1)*size>=filtered.length;$('page').textContent=(page+1)+' / '+Math.max(1,Math.ceil(filtered.length/size))}
function signOut(message=''){sessionEpoch++;loading=false;token=null;stats=null;clearExtended();$('app').hidden=true;$('login').hidden=false;$('password').value='';$('loginError').textContent=message;['metrics','endRows','hist','ordinaryHist','evidence','ordinary','choiceList'].forEach(id=>$(id).replaceChildren())}
function activeTab(){return document.querySelector('[data-tab][aria-selected=true]')?.dataset.tab||'ending'}
function errorLabel(e){return e.name==='AbortError'?'응답 시간 초과':e.code==='57014'?'DB 쿼리 시간 초과':e.status===404?'V860 SQL 설치 필요':e.status?'서버 오류 HTTP '+e.status+(e.code?' / '+e.code:''):'네트워크 연결 오류'}
async function refresh(){
 if(!token||loading)return;
 const epoch=sessionEpoch,tab=activeTab();loading=true;$('refresh').disabled=true;$('status').className='status';$('status').textContent='통계 불러오는 중…';
 try{
  const data=await post('/rest/v1/rpc/get_shindo_admin_stats_v860',{p_choices:tab==='choices'},token);
  if(epoch!==sessionEpoch)return;
  if(tab!==activeTab())return;
  stats={...data,choicesLoaded:tab==='choices'};render();
  const r=data.rollup||{};
  $('status').textContent=(r.backfill_done?'선택 기록 집계 시각 ':'기존 기록 집계 중 · '+fmt(r.processed)+'건 · ')+(r.updated_at?new Date(r.updated_at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'}):'집계 대기');
  if(tab==='choices'&&!r.backfill_done)$('choiceList').prepend(el('p','muted','초기 집계 진행 중: 선택 비율은 아직 전체 기록 기준이 아닙니다.'));
  await refreshExtended(tab);
 }catch(e){if(epoch!==sessionEpoch)return;if(e.status===401||e.status===403)signOut('로그인 세션이 만료됐거나 관리자 권한이 없습니다.');else{$('status').textContent=errorLabel(e)+(stats?' · 마지막 조회 결과 유지':'');$('status').className='status error'}}
 finally{if(epoch===sessionEpoch){loading=false;$('refresh').disabled=false;if(tab!==activeTab())void refresh()}}
}
$('form').addEventListener('submit',async e=>{
 e.preventDefault();$('signIn').disabled=true;$('loginError').textContent='';let auth;
 try{
  auth=await post('/auth/v1/token?grant_type=password',{email:$('email').value.trim(),password:$('password').value});
  $('password').value='';if(!auth.access_token)throw Error('token');
  const allowed=await post('/rest/v1/rpc/shindo_admin_check_v860',{},auth.access_token);
  if(allowed!==true){signOut('등록된 관리자만 접근할 수 있습니다.');return}
  token=auth.access_token;sessionEpoch++;page=0;$('login').hidden=true;$('app').hidden=false;void refresh();
 }catch(err){signOut(auth?errorLabel(err):err.status===400?'이메일 또는 비밀번호를 확인해 주세요.':errorLabel(err))}
 finally{$('signIn').disabled=false}
});
$('refresh').onclick=refresh;$('logout').onclick=()=>signOut();for(let i=1;i<=14;i++){$('day').append(new Option(i+'일차',i))}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>{const active=x===b;x.setAttribute('aria-selected',active);$(x.dataset.tab).hidden=!active});void refresh()});
$('day').onchange=$('search').oninput=()=>{page=0;renderChoices()};$('prev').onclick=()=>{page--;renderChoices()};$('next').onclick=()=>{page++;renderChoices()};
