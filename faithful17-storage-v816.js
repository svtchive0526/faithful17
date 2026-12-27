/* SHINDO V816 — release-only browser storage scope. Never erase legacy saves. */
(()=>{
 'use strict';
 if(window.__SHINDO_FAITHFUL17_STORAGE_V816)return;
 const NORMAL_PREFIX='__faithful17_v1__:';
 const sessionKey='shindo_light_session_v1';
 // Capture the native session methods before the storage scope is installed.
 const sessionNativeGet=Storage.prototype.getItem,sessionNativeSet=Storage.prototype.setItem,sessionNativeRemove=Storage.prototype.removeItem;
 const readSession=()=>{try{return JSON.parse(sessionNativeGet.call(sessionStorage,sessionKey)||'null')}catch(_){return null}};
 const lightSession=readSession();
 const PREFIX=lightSession?.id ? '__faithful17_light_'+lightSession.id+'__:' : NORMAL_PREFIX;
 window.SHINDO_lightSession={
  get:readSession,
  start(goal){const id=crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);sessionNativeSet.call(sessionStorage,sessionKey,JSON.stringify({id,goal,start:true}));},
  goal(goal){const current=readSession();if(current)sessionNativeSet.call(sessionStorage,sessionKey,JSON.stringify({...current,goal}));},
  started(){const current=readSession();if(current)sessionNativeSet.call(sessionStorage,sessionKey,JSON.stringify({...current,start:false}));},
  stop(){sessionNativeRemove.call(sessionStorage,sessionKey);},
  active:!!lightSession?.id
 };
 const sp=Storage.prototype;
 const native={
  get:sp.getItem,set:sp.setItem,remove:sp.removeItem,key:sp.key,
  length:Object.getOwnPropertyDescriptor(sp,'length').get
 };
 const scopedKeys=store=>{
  const out=[],n=native.length.call(store);
  for(let i=0;i<n;i++){
   const key=native.key.call(store,i);
   if(key!==null&&key.startsWith(PREFIX))out.push(key);
  }
  return out;
 };
 const scope=key=>PREFIX+String(key);
 Object.defineProperties(sp,{
  getItem:{...Object.getOwnPropertyDescriptor(sp,'getItem'),value:function(key){return native.get.call(this,scope(key));}},
  setItem:{...Object.getOwnPropertyDescriptor(sp,'setItem'),value:function(key,value){return native.set.call(this,scope(key),value);}},
  removeItem:{...Object.getOwnPropertyDescriptor(sp,'removeItem'),value:function(key){return native.remove.call(this,scope(key));}},
  key:{...Object.getOwnPropertyDescriptor(sp,'key'),value:function(i){const k=scopedKeys(this)[Number(i)>>>0];return k===undefined?null:k.slice(PREFIX.length);}},
  length:{...Object.getOwnPropertyDescriptor(sp,'length'),get:function(){return scopedKeys(this).length;}},
  clear:{...Object.getOwnPropertyDescriptor(sp,'clear'),value:function(){for(const k of scopedKeys(this))native.remove.call(this,k);}}
 });
 // The release has its own IndexedDB archive as well as its own small state.
 if(typeof IDBFactory!=='undefined'){
  const ip=IDBFactory.prototype;
  for(const method of ['open','deleteDatabase']){
   const original=ip[method];
   Object.defineProperty(ip,method,{...Object.getOwnPropertyDescriptor(ip,method),
    value:function(name,...args){return original.call(this,scope(name),...args);}});
  }
 }
 // Native storage events contain the physical key. Translate only release keys,
 // and ignore legacy events; synthetic events are guarded against recursion.
 const emitted=new WeakSet();
 window.addEventListener('storage',event=>{
  if(emitted.has(event)||event.key===null)return;
  event.stopImmediatePropagation();
  if(!event.key.startsWith(PREFIX))return;
  const copy=new StorageEvent('storage',{key:event.key.slice(PREFIX.length),oldValue:event.oldValue,
   newValue:event.newValue,url:event.url,storageArea:event.storageArea});
  emitted.add(copy);window.dispatchEvent(copy);
 },true);
 window.__SHINDO_FAITHFUL17_STORAGE_V816=true;
})();
