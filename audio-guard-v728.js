/* V728: document-scoped audio shutdown; only committed navigation. */
(function(){
 'use strict';
 if(window.SHINDO_audioShutdownV728)return;
 let closing=false;
 const media=new Set(),contexts=new Set();
 const proto=window.HTMLMediaElement?.prototype;
 if(proto){
  const play=proto.play;
  proto.play=function(...args){
   if(closing)return Promise.resolve();
   const el=this;
   if(!media.has(el)){
    media.add(el);
    const release=()=>{if(el.paused||el.ended||el.error){media.delete(el);for(const type of ['pause','ended','error','emptied'])el.removeEventListener(type,release);}};
    for(const type of ['pause','ended','error','emptied'])el.addEventListener(type,release);
   }
   const result=play.apply(el,args);
   if(result?.then)result.then(()=>{if(closing){try{el.pause()}catch(_){}}},()=>{if(el.paused)media.delete(el)});
   return result;
  };
 }
 function track(ctx){if(!contexts.has(ctx)&&ctx.state!=='closed'){contexts.add(ctx);ctx.addEventListener('statechange',()=>{if(ctx.state==='closed')contexts.delete(ctx)});}}
 const wrapped=new Map();
 for(const name of ['AudioContext','webkitAudioContext']){
  const ctor=window[name];if(typeof ctor!=='function')continue;
  try{if(!wrapped.has(ctor))wrapped.set(ctor,new Proxy(ctor,{construct(target,args,newTarget){const ctx=Reflect.construct(target,args,newTarget);track(ctx);if(closing)try{ctx.close().catch(()=>{})}catch(_){}return ctx;}}));window[name]=wrapped.get(ctor);}catch(_){}
 }
 function silence(el){try{el.muted=true;el.pause();el.currentTime=0;}catch(_){}try{el.removeAttribute('src');for(const s of el.querySelectorAll('source'))s.removeAttribute('src');el.load();}catch(_){}}
 function shutdown(){
  if(closing)return;closing=true;
  for(const el of new Set([...media,...document.querySelectorAll('audio,video')]))silence(el);
  media.clear();
  for(const ctx of contexts){try{if(ctx.state!=='closed')ctx.close().catch(()=>{})}catch(_){}}
  contexts.clear();
  for(const frame of document.querySelectorAll('iframe')){try{frame.contentWindow?.SHINDO_audioShutdownV728?.();for(const el of frame.contentDocument?.querySelectorAll('audio,video')||[])silence(el);}catch(_){}}
 }
 window.SHINDO_audioShutdownV728=shutdown;
 window.addEventListener('pagehide',e=>{if(!e.persisted)shutdown()});
})();
