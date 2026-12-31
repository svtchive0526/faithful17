/* SHINDO Q&A v1 — public submission, allowlisted administrator read/status/delete. */
(()=>{
  'use strict';
  // Drop only the ChatGPT referral marker; preserve other parameters and hashes.
  try{
    if(location.search){
      const segments=location.search.slice(1).split('&');
      const kept=segments.filter(part=>new URLSearchParams(part).get('utm_source')!=='chatgpt.com');
      if(kept.length!==segments.length){
        const query=kept.filter(Boolean).join('&');
        history.replaceState(history.state,'',location.pathname+(query?'?'+query:'')+location.hash);
      }
    }
  }catch(_){/* URL cleanup must never block question submission or login. */}
  const BASE='https://buygequemzjfqwstkjox.supabase.co';
  const KEY='sb_publishable_-IAzA4aP5p0dBBotjw3Dfw_uCdgp4I7';
  const TABLE='shindo_qna_questions_v1';
  const $=id=>document.getElementById(id);
  const max=2000;
  const status=(el,message='',error=false)=>{
    el.textContent=message;
    el.classList.toggle('error',error);
    el.hidden=!message;
  };
  async function api(path,{method='GET',body,token,prefer}={}){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),20000);
    try{
      const res=await fetch(BASE+path,{
        method,
        headers:{apikey:KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(prefer?{Prefer:prefer}:{})},
        body:body===undefined?undefined:JSON.stringify(body),
        cache:'no-store',
        credentials:'omit',
        redirect:'error',
        signal:controller.signal
      });
      if(!res.ok){const e=new Error('HTTP '+res.status);e.status=res.status;throw e;}
      const raw=await res.text();
      return raw?JSON.parse(raw):null;
    }finally{clearTimeout(timer);}
  }
  function initQuestion(){
    const form=$('question-form'),input=$('question'),button=$('submit-question'),message=$('submit-status'),success=$('success-panel');
    let busy=false;
    const count=()=>{$('counter').textContent=input.value.length.toLocaleString('ko-KR')+' / 2,000';};
    input.addEventListener('input',count);
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      if(busy)return;
      const question=input.value.trim();
      if(!question||question.length>max){status(message,'질문을 1~2,000자로 입력해주세요.',true);input.focus();return;}
      busy=true;button.disabled=true;input.readOnly=true;button.textContent='제출 중…';status(message);
      try{
        await api('/rest/v1/'+TABLE,{method:'POST',body:{question},prefer:'return=minimal'});
        input.value='';count();form.hidden=true;success.hidden=false;$('success-title').focus();
      }catch(err){
        status(message,err.name==='AbortError'?'응답을 확인하지 못했습니다. 잠시 후 다시 시도해주세요.':'질문을 접수하지 못했습니다. 잠시 후 다시 시도해주세요.',true);
      }finally{busy=false;button.disabled=false;input.readOnly=false;button.textContent='질문 제출하기';}
    });
    $('another-question').addEventListener('click',()=>{success.hidden=true;form.hidden=false;status(message);input.focus();});
    count();
  }
  function initAdmin(){
    const form=$('login-form'),loginPanel=$('login-panel'),adminPanel=$('admin-panel'),email=$('email'),password=$('password'),loginButton=$('login-button'),message=$('admin-status'),list=$('question-list'),pagination=$('pagination'),prev=$('prev'),next=$('next'),refresh=$('refresh'),logoutButton=$('logout');
    const pageSize=25,filters=[...$('answer-filters').querySelectorAll('button[data-answer-filter]')],cards=new Map();
    let token=null,epoch=0,page=0,loading=false,signingIn=false,deleting=false,updating=false,filter='all';
    const syncFilters=()=>filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.answerFilter===filter)));
    const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id);
    function lockControls(){
      const controls=[refresh,prev,next,...filters,...list.querySelectorAll('button')],disabled=controls.map(c=>c.disabled);
      controls.forEach(c=>c.disabled=true);
      return ()=>controls.forEach((c,i)=>c.disabled=disabled[i]);
    }
    const isAdmin=access=>api('/rest/v1/rpc/shindo_qna_is_admin_v1',{method:'POST',body:{},token:access});
    function reset(messageText='',error=false){
      epoch++;token=null;page=0;loading=false;signingIn=false;deleting=false;updating=false;filter='all';syncFilters();filters.forEach(b=>b.disabled=false);refresh.disabled=false;
      loginPanel.hidden=false;adminPanel.hidden=true;cards.clear();list.replaceChildren();pagination.hidden=true;password.value='';loginButton.disabled=false;
      status(message,messageText,error);
    }
    function expire(){reset('로그인 세션 또는 관리자 권한을 확인할 수 없습니다. 다시 로그인해주세요.',true);}
    async function fetchPage(access,target){
      const query=new URLSearchParams({select:'id,created_at,question,answered',order:'created_at.desc,id.desc',limit:String(pageSize+1),offset:String(target*pageSize)});
      if(filter!=='all')query.set('answered',filter==='complete'?'eq.true':'eq.false');
      const result=await api('/rest/v1/'+TABLE+'?'+query,{token:access});
      if(!Array.isArray(result)||result.some(row=>!validId(row.id)||typeof row.answered!=='boolean'))throw new Error('Invalid response');
      return result;
    }
    function showEmpty(){
      if(list.querySelector('.empty'))return;
      const empty=document.createElement('p');empty.className='empty';
      empty.textContent=page?'이 페이지에 질문이 없습니다.':filter==='complete'?'답변 완료된 질문이 없습니다.':filter==='incomplete'?'답변 미완료 질문이 없습니다.':'아직 접수된 질문이 없습니다.';
      list.append(empty);
    }
    function makeCard(row){
      const card=document.createElement('article');card.className='q-card';card.dataset.questionId=row.id;
      const time=document.createElement('p');time.className='q-meta';
      const date=new Date(row.created_at);
      time.textContent=Number.isFinite(date.getTime())?date.toLocaleString('ko-KR',{timeZone:'Asia/Seoul'}):'접수 시각 미확인';
      const text=document.createElement('p');text.className='q-text';text.textContent=String(row.question??'');
      const rowActions=document.createElement('div');rowActions.className='q-delete-actions';
      const answer=document.createElement('button');answer.type='button';answer.className='secondary answer-toggle';
      function renderAnswer(){
        card.classList.toggle('is-answered',row.answered);
        answer.textContent=row.answered?'답변 완료':'답변 미완료';
        answer.setAttribute('aria-pressed',String(row.answered));
        answer.title=row.answered?'클릭하여 답변 미완료로 변경':'클릭하여 답변 완료로 변경';
        answer.setAttribute('aria-label',answer.title);
      }
      renderAnswer();
      const remove=document.createElement('button');remove.type='button';remove.className='secondary admin-delete';remove.textContent='삭제';remove.setAttribute('aria-label','질문 삭제');
      const note=document.createElement('span');note.className='q-delete-status';note.setAttribute('role','status');
      answer.addEventListener('click',async()=>{
        if(!token||loading||deleting||updating||answer.disabled)return;
        if(!validId(row.id)){note.textContent='잘못된 질문 ID입니다.';return;}
        const access=token,version=epoch,wasAnswered=row.answered,desired=!wasAnswered;
        const unlock=lockControls();updating=true;note.textContent='상태 저장 중…';let changed=false,updatedRows=null,syncError=false;
        try{
          const allowed=await isAdmin(access);if(version!==epoch)return;
          if(allowed!==true){expire();return;}
          const query=new URLSearchParams({id:'eq.'+row.id,answered:'eq.'+String(wasAnswered),select:'id,answered'});
          const result=await api('/rest/v1/'+TABLE+'?'+query,{method:'PATCH',body:{answered:desired},token:access,prefer:'return=representation'});
          if(version!==epoch)return;
          if(!Array.isArray(result)||result.length!==1||result[0]?.id!==row.id||result[0]?.answered!==desired)throw new Error('Update not confirmed');
          row.answered=desired;renderAnswer();changed=true;
          note.textContent=desired?'답변 완료로 저장했습니다.':'답변 미완료로 저장했습니다.';
          // Keep every other card mounted. Only a filtered view needs a quiet
          // page query to replace the row that no longer matches that filter.
          if(filter!=='all'){
            try{updatedRows=await fetchPage(access,page);}
            catch(err){
              if(version!==epoch)return;
              if(err.status===401||err.status===403){expire();return;}
              syncError=true;
            }
          }
        }catch(err){
          if(version!==epoch)return;
          if(err.status===401){expire();return;}
          note.textContent=err.status===403?'상태 변경 권한을 확인해주세요.':'상태 변경 결과를 확인하지 못했습니다. 새로고침 후 확인해주세요.';
        }finally{
          if(version===epoch){
            updating=false;unlock();
            if(changed&&filter!=='all'){
              const notice=desired?'답변 완료로 변경했습니다.':'답변 미완료로 변경했습니다.';
              if(updatedRows)renderPage(updatedRows,page,notice);
              else if(syncError){
                // Persistence succeeded; do not roll back the confirmed state.
                cards.delete(row.id);card.remove();
                if(!cards.size)showEmpty();
                next.disabled=true;
                prev.disabled=page===0;
                pagination.hidden=page===0;
                status(message,notice+' 목록의 추가 질문을 불러오지 못했습니다. 필요하면 새로고침을 눌러주세요.',true);
              }
            }
          }
        }
      });
      remove.addEventListener('click',async()=>{
        if(!token||loading||deleting||updating||remove.disabled)return;
        if(!validId(row.id)){note.textContent='잘못된 질문 ID입니다.';return;}
        if(!window.confirm('이 질문을 삭제할까요? 삭제한 질문은 복구할 수 없습니다.'))return;
        const access=token,version=epoch,targetPage=page>0&&cards.size===1?page-1:page;
        const unlock=lockControls();
        deleting=true;note.textContent='삭제 중…';let deleted=false;
        try{
          const allowed=await isAdmin(access);if(version!==epoch)return;
          if(allowed!==true){expire();return;}
          const result=await api('/rest/v1/'+TABLE+'?id=eq.'+encodeURIComponent(row.id)+'&select=id',{method:'DELETE',token:access,prefer:'return=representation'});
          if(version!==epoch)return;
          if(!Array.isArray(result)||result.length!==1||result[0]?.id!==row.id)throw new Error('Delete not confirmed');
          deleted=true;note.textContent='삭제 완료';
        }catch(err){
          if(version!==epoch)return;
          if(err.status===401){expire();return;}
          note.textContent=err.status===403?'삭제 권한을 확인해주세요.':'삭제 결과를 확인하지 못했습니다. 새로고침 후 확인해주세요.';
        }finally{
          if(version===epoch){deleting=false;unlock();if(deleted)await load(targetPage,'질문 1건 삭제 완료');}
        }
      });

      rowActions.append(answer,remove,note);card.append(time,text,rowActions);
      return {card,update(fresh){
        if(row.answered!==fresh.answered){row.answered=fresh.answered;renderAnswer();note.textContent='';}
        if(row.question!==fresh.question){row.question=fresh.question;text.textContent=String(row.question??'');}
      }};
    }
    function renderPage(result,target,notice=''){
      const rows=result.slice(0,pageSize),wanted=new Set(rows.map(row=>row.id));
      page=target;
      for(const [id,record] of cards)if(!wanted.has(id)){record.card.remove();cards.delete(id);}
      if(rows.length){
        list.querySelector('.empty')?.remove();
        // Reconcile by ID: cards that are still visible retain their DOM,
        // text, controls and scroll position. Only missing/new cards change.
        let cursor=list.firstElementChild;
        for(const row of rows){
          let record=cards.get(row.id);
          if(record)record.update(row);
          else{record=makeCard(row);cards.set(row.id,record);}
          if(record.card!==cursor)list.insertBefore(record.card,cursor);
          cursor=record.card.nextElementSibling;
        }
      }else showEmpty();
      status(message,[notice,rows.length?(page*pageSize+1)+'~'+(page*pageSize+rows.length)+'번째 질문':''].filter(Boolean).join(' · '));
      $('page-number').textContent=(page+1)+' 페이지';
      prev.disabled=page===0;next.disabled=result.length<=pageSize;pagination.hidden=page===0&&result.length<=pageSize;
    }
    async function load(target=page,notice=''){
      if(!token||loading||deleting||updating)return;
      const access=token,version=epoch;
      loading=true;refresh.disabled=true;prev.disabled=true;next.disabled=true;filters.forEach(b=>b.disabled=true);pagination.hidden=true;cards.clear();list.replaceChildren();
      status(message,'질문을 불러오는 중…');
      try{
        if(await isAdmin(access)!==true){if(version===epoch)expire();return;}
        const result=await fetchPage(access,target);
        if(version!==epoch)return;
        renderPage(result,target,notice);
      }catch(err){
        if(version!==epoch)return;
        if(err.status===401||err.status===403){expire();return;}
        status(message,'질문을 불러오지 못했습니다. 연결 및 SQL 설정을 확인해주세요.',true);
      }finally{if(version===epoch){loading=false;refresh.disabled=false;filters.forEach(b=>b.disabled=false);}}
    }
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      if(signingIn)return;
      signingIn=true;loginButton.disabled=true;status(message,'로그인 중…');
      const version=++epoch;
      let access;
      try{
        const result=await api('/auth/v1/token?grant_type=password',{method:'POST',body:{email:email.value.trim(),password:password.value}});
        access=result?.access_token;
        password.value='';
        if(!access||await isAdmin(access)!==true)throw new Error('Not authorized');
        if(version!==epoch)return;
        token=access;loginPanel.hidden=true;adminPanel.hidden=false;
        await load(0);
      }catch(err){
        if(version!==epoch)return;
        if(access)void api('/auth/v1/logout?scope=local',{method:'POST',token:access}).catch(()=>{});
        reset('로그인 또는 관리자 권한 확인에 실패했습니다.',true);
      }finally{if(version===epoch){signingIn=false;loginButton.disabled=false;password.value='';}}
    });
    filters.forEach(button=>button.addEventListener('click',()=>{
      if(loading||deleting||updating||!token||button.dataset.answerFilter===filter)return;
      filter=button.dataset.answerFilter;syncFilters();void load(0);
    }));
    syncFilters();
    refresh.addEventListener('click',()=>load(0));
    prev.addEventListener('click',()=>{if(page>0)load(page-1);});
    next.addEventListener('click',()=>load(page+1));
    logoutButton.addEventListener('click',()=>{
      const access=token;
      reset('로그아웃되었습니다.');
      if(access)void api('/auth/v1/logout?scope=local',{method:'POST',token:access}).catch(()=>{});
      email.focus();
    });
    window.addEventListener('pagehide',()=>reset());
  }
  if(document.body.dataset.page==='admin')initAdmin();
  else if(document.body.dataset.page==='question')initQuestion();
})();
