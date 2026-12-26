/* V886 — resilient public ending-statistics reads; V823 write/outbox rules unchanged. */
(()=>{
 'use strict';
 const BASE='https://buygequemzjfqwstkjox.supabase.co/rest/v1/rpc/';
 const KEY='sb_publishable_-IAzA4aP5p0dBBotjw3Dfw_uCdgp4I7';
 const RELEASE=Date.parse('2026-12-25T00:00:00+09:00');
 const RESULT='shindo_stats_v823_result';
 // The completion marker is story state (restored with saves). Pending uploads
 // are not; they survive a normal replay/full reset until acknowledged.
 const PENDING='ending_stats_v823_pending_';
 const ids=new Set('salvation flight judgment escape gyeolsok dogodai gyeollyeol gaekgi doksil tongkwae wiban hyungje sunjik revenge rapture jilsi fanatic mollak shortfall gunshot opan haego'.split(' '));
 const valid=r=>r&&typeof r.id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(r.id)&&ids.has(r.ending);
 const official=()=>{try{return Date.now()>=RELEASE&&localStorage.getItem('__shindo_reset_epoch')==='2026-12-25-release-v820-1';}catch(_){return false}};
 function uuid(){
  if(typeof crypto.randomUUID==='function')return crypto.randomUUID();
  const a=crypto.getRandomValues(new Uint8Array(16));a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;
  const x=Array.from(a,v=>v.toString(16).padStart(2,'0')).join('');
  return x.slice(0,8)+'-'+x.slice(8,12)+'-'+x.slice(12,16)+'-'+x.slice(16,20)+'-'+x.slice(20);
 }
 function read(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch(_){return null}}
 function pending(){
  const out=[];
  try{for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);if(!key?.startsWith(PENDING))continue;
   const r=read(key);if(valid(r)&&key===PENDING+r.id)out.push(r);
  }}catch(_){}
  return out;
 }
 async function rpc(name,body,keepalive=false,timeout=8000){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
  try{
   const response=await fetch(BASE+name,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',keepalive,signal:controller.signal});
   if(!response.ok)throw new Error('Ending statistics HTTP '+response.status);
   return await response.json();
  }finally{clearTimeout(timer)}
 }
 let inFlight=null,retryTimer=null,retryDelay=15000;
 function retry(){
  if(retryTimer!==null||!official()||!pending().length)return;
  retryTimer=setTimeout(()=>{retryTimer=null;void flush();},retryDelay);
  retryDelay=Math.min(retryDelay*2,120000);
 }
 function flush(){
  if(!official())return Promise.resolve();
  if(inFlight)return inFlight;
  if(retryTimer!==null){clearTimeout(retryTimer);retryTimer=null}
  inFlight=Promise.resolve().then(async()=>{
   const seen=new Set();
   for(;;){
    const batch=pending().filter(r=>!seen.has(r.id));
    if(!batch.length)break;
    for(const r of batch){
     seen.add(r.id);
     try{
      const accepted=await rpc('record_shindo_ending',{p_attempt_id:r.id,p_ending_id:r.ending},true);
      if(accepted===true){
       readCache=null;
       if(!r.items||await rpc('record_shindo_ending_items',{p_attempt_id:r.id,p_evidence:r.items.evidence,p_ordinary:r.items.ordinary},true)===true)localStorage.removeItem(PENDING+r.id);
      }
     }catch(_){/* The durable outbox will retry; game progress is never blocked. */}
    }
   }
  }).finally(()=>{
   inFlight=null;
   if(pending().length)retry();else retryDelay=15000;
  });
  return inFlight;
 }
 function record(ending,items){
  if(!official()||!ids.has(ending))return;
  readCache=null;
  window.SHINDO_playerBackupV861?.schedule();
  try{
   let r=read(RESULT);
   if(!valid(r)){
    r={id:uuid(),ending,items:{evidence:Array.isArray(items?.evidence)?items.evidence:[],ordinary:Array.isArray(items?.ordinary)?items.ordinary.filter(x=>['old-notebook','counseling-log','movie-poster-file','vintage-sticker','picture-diary','burner-phone-messages','priest-ordination-video'].includes(x)):[]}};
    // Persist the ID before issuing a request, even if the browser reloads.
    localStorage.setItem(RESULT,JSON.stringify(r));
   }
   // The first actual ending title is authoritative; the same play's epilogue
   // and re-render reuse its UUID even if marked again by another scene.
   localStorage.setItem(PENDING+r.id,JSON.stringify(r));
   void flush();
  }catch(_){}
 }
 // Public reads do not depend on a local reset marker, and never record an ending.
 // A short-lived, validated snapshot is shared across gallery cards, not persisted.
 let readFlight=null,readCache=null;
 function validateStats(stats){
  const total=stats?.total,counts=stats?.counts;
  if(!Number.isSafeInteger(total)||total<=0||!counts||typeof counts!=='object'||Array.isArray(counts))throw new Error('Invalid ending statistics');
  let sum=0;
  for(const [id,count] of Object.entries(counts)){
   if(!ids.has(id)||!Number.isSafeInteger(count)||count<0||count>total)throw new Error('Invalid ending count');
   sum+=count;
  }
  if(sum!==total)throw new Error('Incomplete ending statistics');
  return {total,counts};
 }
 function readStats(){
  if(readFlight)return readFlight;
  if(readCache&&Date.now()-readCache.at<30000)return Promise.resolve(readCache.stats);
  readFlight=(async()=>{
   // Wait briefly for an already pending official upload, but never let it
   // block the public request. Non-official sessions cannot upload.
   if(official()){
    let timer;try{await Promise.race([flush(),new Promise(resolve=>{timer=setTimeout(resolve,1800)})]);}catch(_){}finally{clearTimeout(timer)}
   }
   for(let attempt=0;attempt<2;attempt++){
    try{
     const stats=validateStats(await rpc('get_shindo_ending_stats',{},false,25000));
     readCache={at:Date.now(),stats};
     return stats;
    }catch(error){
     if(attempt===1){console.warn('[SHINDO V886] ending statistics read failed',error);return null;}
     await new Promise(resolve=>setTimeout(resolve,600));
    }
   }
   return null;
  })().finally(()=>{readFlight=null});
  return readFlight;
 }
 async function percentage(ending){
  if(!ids.has(ending))return null;
  const stats=await readStats();
  if(!stats)return null;
  return (100*(stats.counts[ending]??0)/stats.total).toFixed(2)+'%';
 }
 window.SHINDO_endingStatsV823={record,percentage};
 window.addEventListener('online',()=>{void flush()});
 window.addEventListener('pageshow',()=>{void flush()});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')void flush()});
 void flush();
})();
