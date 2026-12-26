/* V840: preserve audio intent across app switching; shutdown only on committed navigation. */
(function(){
 'use strict';
 if(window.SHINDO_audioShutdownV728)return;
 let closing=false, retryTimers=[],replayPaused=false,rawPause=null;
 const media=new Set(),wanted=new Map(),contexts=new Map();
 const proto=window.HTMLMediaElement?.prototype;
 const source=el=>el.src||el.currentSrc||'';
 const resumable=el=>el instanceof (window.HTMLAudioElement||window.HTMLMediaElement)&&!!source(el)&&(el.loop||window.SHINDO_settings?.category?.(source(el))==='bgm');
 const observed=new WeakSet();
 function observe(el){
  if(observed.has(el))return;observed.add(el);
  const release=()=>{if(el.paused||el.ended||el.error)media.delete(el);if(el.ended||el.error||!source(el))wanted.delete(el);};
  for(const type of ['pause','ended','error','emptied'])el.addEventListener(type,release);
  el.addEventListener('playing',()=>media.add(el));
 }
 if(proto){
  const play=proto.play,pause=proto.pause,load=proto.load;rawPause=pause;
  proto.play=function(...args){
   if(closing||replayPaused)return Promise.resolve();
   const el=this;observe(el);media.add(el);
   if(resumable(el))wanted.set(el,source(el));else wanted.delete(el);
   let result;try{result=play.apply(el,args);}catch(err){media.delete(el);wanted.delete(el);throw err;}
   if(result?.then)result.then(()=>{if(closing||replayPaused){try{if(replayPaused)rawPause.call(el);else el.pause()}catch(_){}}},err=>{if(el.paused)media.delete(el);if(err?.name!=='NotAllowedError'&&err?.name!=='AbortError')wanted.delete(el);});
   return result;
  };
  // Native OS interruption emits pause without invoking this JS method.
  // An explicit game pause/load, by contrast, cancels recovery intent.
  proto.pause=function(...args){wanted.delete(this);return pause.apply(this,args);};
  proto.load=function(...args){wanted.delete(this);return load.apply(this,args);};
 }
 function track(ctx){
  if(contexts.has(ctx)||ctx.state==='closed')return;
  const rec={wanted:ctx.state==='running',resume:ctx.resume.bind(ctx),suspend:ctx.suspend.bind(ctx)};
  contexts.set(ctx,rec);
  try{
   const suspend=ctx.suspend.bind(ctx);
   ctx.resume=function(...args){rec.wanted=true;return replayPaused?Promise.resolve():rec.resume(...args);};
   ctx.suspend=function(...args){rec.wanted=false;return suspend(...args);};
  }catch(_){}
  ctx.addEventListener('statechange',()=>{if(ctx.state==='closed')contexts.delete(ctx);else if(ctx.state==='running')rec.wanted=true;});
 }
 const wrapped=new Map();
 for(const name of ['AudioContext','webkitAudioContext']){
  const ctor=window[name];if(typeof ctor!=='function')continue;
  try{if(!wrapped.has(ctor))wrapped.set(ctor,new Proxy(ctor,{construct(target,args,newTarget){const ctx=Reflect.construct(target,args,newTarget);track(ctx);if(closing)try{ctx.close().catch(()=>{})}catch(_){}return ctx;}}));window[name]=wrapped.get(ctor);}catch(_){}
 }
 function recover(){
  if(closing||replayPaused||document.hidden)return;
  for(const [ctx,r] of contexts)if(r.wanted&&(ctx.state==='suspended'||ctx.state==='interrupted'))try{Promise.resolve(r.resume()).catch(()=>{});}catch(_){}
  for(const [el,src] of wanted){
   if(el.ended||el.error||source(el)!==src||!resumable(el)){wanted.delete(el);continue;}
   if(el.paused)try{Promise.resolve(el.play()).catch(()=>{});}catch(_){}
  }
 }
 function cancelRetries(){for(const t of retryTimers)clearTimeout(t);retryTimers=[];}
 function foreground(){
  if(closing||replayPaused||document.hidden)return;
  cancelRetries();recover();
  retryTimers=[setTimeout(recover,350),setTimeout(recover,1200)];
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelRetries();else foreground();});
 document.addEventListener('resume',foreground);
 window.addEventListener('focus',foreground);
 window.addEventListener('pageshow',foreground);
 // iOS and other mobile browsers may require a fresh user gesture after interruption.
 for(const type of ['pointerdown','touchend','keydown','click'])window.addEventListener(type,recover,{capture:true,passive:true});
 function silence(el){try{el.muted=true;el.pause();el.currentTime=0;}catch(_){}try{el.removeAttribute('src');for(const s of el.querySelectorAll('source'))s.removeAttribute('src');el.load();}catch(_){}}
 function shutdown(){
  if(closing)return;closing=true;cancelRetries();
  for(const el of new Set([...media,...wanted.keys(),...document.querySelectorAll('audio,video')]))silence(el);
  media.clear();wanted.clear();
  for(const ctx of contexts.keys()){try{if(ctx.state!=='closed')ctx.close().catch(()=>{})}catch(_){}}
  contexts.clear();
  for(const frame of document.querySelectorAll('iframe')){try{frame.contentWindow?.SHINDO_audioShutdownV728?.();for(const el of frame.contentDocument?.querySelectorAll('audio,video')||[])silence(el);}catch(_){}}
 }
 // Replay audio belongs to the isolated document. Temporarily suspend only
 // the original page; do not clear its background-music recovery intent.
 window.SHINDO_pauseAudioForReplayV873=()=>{
  if(closing||replayPaused)return ()=>{};
  replayPaused=true;cancelRetries();
  for(const el of new Set([...media,...wanted.keys(),...document.querySelectorAll('audio,video')]))if(!el.paused)try{rawPause?.call(el);}catch(_){}
  for(const [ctx,r] of contexts)if(ctx.state==='running'||ctx.state==='interrupted')try{Promise.resolve(r.suspend()).catch(()=>{})}catch(_){}
  let released=false;return ()=>{if(released)return;released=true;replayPaused=false;foreground();};
 };
 window.SHINDO_audioShutdownV728=shutdown;
 window.addEventListener('pagehide',e=>{if(!e.persisted)shutdown();else cancelRetries();});
})();
