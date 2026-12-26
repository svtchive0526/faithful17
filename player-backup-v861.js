/* V861 optional player backup. No change to anonymous statistics. */
(()=>{
'use strict';
const KEY='__shindo_player_account_v861', PREFIX='shindo_ending_collection_v739_', PENDING='__shindo_reset_pending';
const ids='salvation flight judgment escape gyeolsok dogodai gyeollyeol gaekgi doksil tongkwae wiban hyungje sunjik revenge rapture jilsi fanatic mollak shortfall gunshot opan haego'.split(' ').filter((x,i,a)=>a.indexOf(x)===i);
const BASE='https://buygequemzjfqwstkjox.supabase.co/rest/v1/rpc/', API='sb_publishable_-IAzA4aP5p0dBBotjw3Dfw_uCdgp4I7';
const read=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
const validId=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const validSecret=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const local=()=>ids.filter(id=>read(PREFIX+id)==='1');
function account(){try{const a=JSON.parse(read(KEY));return a&&validSecret(a.secret)&&(validId(a.id)||a.id===null)?a:null}catch(_){return null}}
function save(a){localStorage.setItem(KEY,JSON.stringify(a))}
const same=a=>{const b=account();return !!b&&b.id===a.id&&b.secret===a.secret&&!read(PENDING)};
const secret=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
let busy=false,dirty=false,timer=null,status='',last=null;
function emit(){window.dispatchEvent(new Event('shindo-player-backup-v861'))}
async function rpc(name,body){
 const controller=new AbortController(),t=setTimeout(()=>controller.abort(),12000);
 try{const r=await fetch(BASE+name,{method:'POST',headers:{apikey:API,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}
}
async function sync(a=account(),link=false){
 if(!a||busy||read(PENDING))return false;
 if(!link&&!same(a))return false;
 busy=true;status='백업 중…';emit();
 try{
  const result=await rpc('shindo_player_backup_sync_v861',{p_id:a.id,p_secret:a.secret,p_endings:local(),p_create:a.id===null});
  if(!validId(result?.player_id)||!Array.isArray(result.endings)||result.endings.some(x=>!ids.includes(x)))throw Error('invalid response');
  if(!same(a))return false;
  const next={id:result.player_id,secret:a.secret,updated:result.updated_at};
  save(next);
  for(const id of result.endings)localStorage.setItem(PREFIX+id,'1');
  last=result.endings.length;status='서버 백업 완료';return true;
 }catch(e){status='백업 실패 · 기존 기록은 유지됩니다. 다시 시도해 주세요.';return false}
 finally{busy=false;emit();if(dirty){dirty=false;schedule()}}
}
function schedule(){
 if(!account()||read(PENDING))return;
 if(busy){dirty=true;return}
 clearTimeout(timer);timer=setTimeout(()=>void sync(),700);
}
async function create(){
 if(busy||account())return;
 try{const a={id:null,secret:secret()};save(a);await sync(a)}catch(_){status='브라우저 저장소에 접근할 수 없습니다.';emit()}
}
async function login(id,key){
 if(busy||account()||!validId(id)||!validSecret(key)){status='고유번호와 복구 비밀번호를 확인해 주세요.';emit();return}
 // Validate credentials before storing them or transferring local achievements.
 busy=true;status='계정 확인 중…';emit();
 try{
  const r=await rpc('shindo_player_backup_sync_v861',{p_id:id,p_secret:key,p_endings:[],p_create:false});
  if(r?.player_id!==id.toLowerCase()||!Array.isArray(r.endings)||r.endings.some(x=>!ids.includes(x)))throw Error('invalid response');
  if(account()||read(PENDING))return;
  save({id:r.player_id,secret:key,updated:r.updated_at});
  for(const e of r.endings)localStorage.setItem(PREFIX+e,'1');
  last=r.endings.length;status='로그인 완료';
 }catch(_){status='로그인 실패 · 번호, 비밀번호 또는 서버 연결을 확인해 주세요.'}
 finally{busy=false;emit()}
 if(account())await sync();
}
function logout(){if(busy)return;clearTimeout(timer);try{localStorage.removeItem(KEY);last=null;status='연동 해제 · 이 기기의 엔딩은 유지됩니다.'}catch(_){status='연동 해제 실패'}emit()}
async function erase(){
 const a=account();if(!a?.id||busy)return;
 busy=true;clearTimeout(timer);status='서버 기록 삭제 중…';emit();
 try{if(await rpc('shindo_player_backup_delete_v861',{p_id:a.id,p_secret:a.secret})!==true)throw Error('delete failed');if(same(a)){localStorage.removeItem(KEY);last=null;status='서버 계정 삭제 완료 · 이 기기의 기록은 유지됩니다.'}}catch(_){status='삭제 확인 실패 · 다시 시도해 주세요.'}finally{busy=false;emit()}
}
function mount(host){
 const section=document.createElement('section');section.style.cssText='padding:12px 0;display:grid;gap:8px;text-align:left';
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
 const heading=el('button','플레이어 계정 및 백업 ›');heading.type='button';heading.className='action';heading.setAttribute('aria-expanded','false');
 const body=el('div');body.hidden=true;body.style.cssText='display:none;gap:8px;padding:8px 0';
 const info=el('p');info.style.cssText='white-space:pre-line;font-size:13px;line-height:1.6;margin:0;color:inherit';info.setAttribute('role','status');
 const controls=el('div');controls.style.cssText='display:grid;gap:8px';
 const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.className='action';b.style.cssText='border:1px solid #666;border-radius:8px;padding:10px;text-align:center;justify-content:center';b.disabled=busy;b.onclick=fn;return b};
 const input=(label,type)=>{const n=el('input');n.type=type;n.placeholder=label;n.setAttribute('aria-label',label);n.autocomplete='off';n.spellcheck=false;n.style.cssText='width:100%;box-sizing:border-box;padding:10px;background:#222;color:white;border:1px solid #777;border-radius:6px;font:inherit';return n};
 let reveal=false,mode='main';
 function render(){
  const a=account();info.textContent=(a?.id?'고유번호: '+a.id:a?'계정 발급 대기 중':'비회원 플레이 중')+'\n이 기기의 엔딩: '+local().length+' / 22'+(last===null?'':' · 서버: '+last+' / 22')+(a?.updated?'\n최근 백업: '+new Date(a.updated).toLocaleString('ko-KR'):'')+(status?'\n'+status:'');
  controls.replaceChildren();
  if(a){
   controls.append(btn('지금 백업하기',()=>void sync()),btn(reveal?'복구 비밀번호 숨기기':'계정 정보 확인',()=>{reveal=!reveal;render()}));
   if(reveal){const note=el('p','고유번호와 복구 비밀번호를 안전한 곳에 보관하세요. 분실 시 계정을 복구할 수 없습니다.');const k=input('복구 비밀번호','text');k.readOnly=true;k.value=a.secret;controls.append(note,k,btn('계정 정보 복사',async()=>{try{await navigator.clipboard.writeText('고유번호: '+(a.id||'발급 대기')+'\n복구 비밀번호: '+a.secret);status='계정 정보 복사 완료'}catch(_){status='복사 실패 · 직접 선택해 복사해 주세요.'}render()}))}
   controls.append(btn('연동 해제',()=>{if(confirm('서버 계정은 유지됩니다. 다시 로그인하려면 고유번호와 복구 비밀번호가 필요합니다.')){reveal=false;logout()}}));
   if(a.id)controls.append(btn('서버 계정 및 백업 삭제',()=>{if(confirm('서버의 계정과 엔딩 백업을 영구 삭제합니다. 이 기기의 엔딩은 유지됩니다. 계속할까요?'))void erase()}));
  }else if(mode==='login'){
   const i=input('플레이어 고유번호','text'),k=input('복구 비밀번호','password');controls.append(i,k,btn('로그인 및 기록 합치기',()=>{if(confirm('이 기기와 서버의 엔딩 해금 기록을 합칩니다. 다른 사람의 계정에는 로그인하지 마세요.'))void login(i.value.trim().toLowerCase(),k.value.trim().toLowerCase())}),btn('취소',()=>{mode='main';render()}));
  }else{
   controls.append(el('p','이메일 없이 계정을 만들고 엔딩을 서버에 백업할 수 있습니다. 계정 생성은 선택 사항입니다.'),btn('고유번호 발급 및 백업',()=>{if(confirm('현재 엔딩 해금 기록을 서버에 저장하고 복구 비밀번호를 발급합니다.')){reveal=true;void create()}}),btn('기존 계정 불러오기',()=>{mode='login';render()}));
  }
 }
 heading.onclick=()=>{body.hidden=!body.hidden;body.style.display=body.hidden?'none':'grid';heading.setAttribute('aria-expanded',String(!body.hidden));if(!body.hidden){render();if(account())schedule()}};
 body.append(info,controls);section.append(heading,body);host.append(section);
 window.addEventListener('shindo-player-backup-v861',()=>{if(!body.hidden)render()});
 window.addEventListener('shindo-settings-closed-v861',()=>{reveal=false;mode='main';body.hidden=true;body.style.display='none';heading.setAttribute('aria-expanded','false');controls.replaceChildren()});
}
window.SHINDO_playerBackupV861={mount,schedule};
window.addEventListener('online',schedule);window.addEventListener('pageshow',schedule);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
window.addEventListener('storage',e=>{if(e.key===KEY||e.key?.startsWith(PREFIX)){emit();if(e.key?.startsWith(PREFIX))schedule()}});
schedule();
})();
