/* Anonymous gameplay choice events. No visitor identity, input values or account data. */
(()=>{
'use strict';
const endpoint='https://buygequemzjfqwstkjox.supabase.co/rest/v1/rpc/record_shindo_choices';
const key='sb_publishable_-IAzA4aP5p0dBBotjw3Dfw_uCdgp4I7', prefix='ending_stats_v824_choice_';
const official=()=>{try{return Date.now()>=Date.parse('2026-12-25T00:00:00+09:00')&&localStorage.getItem('__shindo_reset_epoch')==='2026-12-25-release-v820-1';}catch(_){return false}};
const clean=(x,n)=>String(x??'').replace(/\s+/g,' ').trim().slice(0,n);
function uuid(){if(crypto.randomUUID)return crypto.randomUUID();const a=crypto.getRandomValues(new Uint8Array(16));a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;const s=Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');return s.slice(0,8)+'-'+s.slice(8,12)+'-'+s.slice(12,16)+'-'+s.slice(16,20)+'-'+s.slice(20);}
let busy=false,timer=null,delay=3000;
function batch(){const out=[];try{for(let i=0;i<localStorage.length&&out.length<8;i++){const k=localStorage.key(i);if(k?.startsWith(prefix)){try{const r=JSON.parse(localStorage.getItem(k));if(r?.id&&k===prefix+r.id)out.push(r)}catch(_){}}}}catch(_){}return out}
function schedule(ms=delay){if(timer!==null||!official())return;timer=setTimeout(()=>{timer=null;void flush()},ms)}
async function flush(){if(!official()||busy)return;if(timer!==null){clearTimeout(timer);timer=null}const rows=batch();if(!rows.length)return;busy=true;let ok=false;
const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),8000);
try{const r=await fetch(endpoint,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({p_events:rows}),signal:ctl.signal,cache:'no-store',keepalive:true});if(r.ok&&await r.json()===true){rows.forEach(x=>localStorage.removeItem(prefix+x.id));ok=true}}catch(_){}finally{clearTimeout(timeout);busy=false;delay=ok?3000:Math.min(120000,delay*2);if(batch().length)schedule(ok?20:delay)}
}
function choice(day,scene,question,answer,options=[]){if(!official())return;try{day=Number(day);scene=Number(scene);question=clean(question,250);answer=clean(answer,400);if(!Number.isInteger(day)||day<1||day>14||!Number.isInteger(scene)||scene<0||!question||!answer)return;
const list=[];let bytes=0;for(const o of options){const s=clean(o,400);if(!s||list.includes(s))continue;const size=new TextEncoder().encode(JSON.stringify(s)).length+2;if(bytes+size>4400)break;list.push(s);bytes+=size}
const row={id:uuid(),day,scene,question,answer,options:list};localStorage.setItem(prefix+row.id,JSON.stringify(row));schedule();}catch(_){}}
window.SHINDO_analyticsV824={choice};
window.addEventListener('online',()=>void flush());window.addEventListener('pageshow',()=>void flush());document.addEventListener('visibilitychange',()=>{void flush()});window.addEventListener('pagehide',()=>{void flush()});void flush();
})();
