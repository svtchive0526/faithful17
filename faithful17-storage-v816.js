/* SHINDO V816 — release-only browser storage scope. Never erase legacy saves. */
(()=>{
 'use strict';
 if(window.__SHINDO_FAITHFUL17_STORAGE_V816)return;
 const NORMAL_PREFIX='__faithful17_v1__:', LIGHT_PREFIX='__faithful17_light_';
 // V896: only the permanent V739 flags are shared. First-unlock notices, saves,
 // account data, story choices, session storage and save archives stay scoped.
 const endingPrefix='shindo_ending_collection_v739_';
 const endingKeys=new Set('salvation flight judgment escape gyeolsok dogodai gyeollyeol gaekgi doksil tongkwae wiban hyungje sunjik revenge rapture jilsi fanatic mollak shortfall gunshot opan haego'
  .split(' ').map(id=>endingPrefix+id));
 const sessionKey='shindo_light_session_v1';
 // Capture the native session methods before the storage scope is installed.
 const sessionNativeGet=Storage.prototype.getItem,sessionNativeSet=Storage.prototype.setItem,sessionNativeRemove=Storage.prototype.removeItem;
 const readSession=()=>{try{return JSON.parse(sessionNativeGet.call(sessionStorage,sessionKey)||'null')}catch(_){return null}};
 const lightSession=readSession();
 const PREFIX=lightSession?.id ? LIGHT_PREFIX+lightSession.id+'__:' : NORMAL_PREFIX;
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
 // Before V896, ending flags lived inside each Light run. Collect keys before
 // moving them because writes and removals can change Storage.key() order.
 function mergeLightEndings(store){
  const old=[];
  for(let i=0,n=native.length.call(store);i<n;i++){
   const key=native.key.call(store,i);
   if(!key?.startsWith(LIGHT_PREFIX))continue;
   const sep=key.indexOf('__:',LIGHT_PREFIX.length);
   if(sep<=LIGHT_PREFIX.length)continue;
   const name=key.slice(sep+3);
   if(endingKeys.has(name))old.push([key,NORMAL_PREFIX+name]);
  }
  for(const [key,dest] of old){
   try{
    if(native.get.call(store,key)!=='1')continue;
    if(native.get.call(store,dest)!=='1')native.set.call(store,dest,'1');
    // Retire verified duplicates so a later full reset cannot restore them.
    if(native.get.call(store,dest)==='1')native.remove.call(store,key);
   }catch(_){/* Leave the source in place for the next load. */}
  }
 }
 try{mergeLightEndings(localStorage);}catch(_){/* Browser storage unavailable. */}
 const scope=key=>PREFIX+String(key);
 const shared=(store,key)=>!!lightSession?.id&&endingKeys.has(key)&&store===localStorage;
 const sharedPrefix=NORMAL_PREFIX+endingPrefix,runEndingPrefix=PREFIX+endingPrefix;
 function visible(store,key){
  if(key.startsWith(PREFIX)){
   // Ignore stale duplicates from a previous run of this same Light session.
   return !lightSession?.id||!key.startsWith(runEndingPrefix)||!shared(store,key.slice(PREFIX.length));
  }
  return !!lightSession?.id&&key.startsWith(sharedPrefix)&&shared(store,key.slice(NORMAL_PREFIX.length));
 }
 const nameOf=key=>key.slice(key.startsWith(PREFIX)?PREFIX.length:NORMAL_PREFIX.length);
 const scopedKeys=store=>{
  const out=[],n=native.length.call(store);
  for(let i=0;i<n;i++){
   const key=native.key.call(store,i);
   if(key!==null&&visible(store,key))out.push(key);
  }
  return out;
 };
 Object.defineProperties(sp,{
  getItem:{...Object.getOwnPropertyDescriptor(sp,'getItem'),value:function(key){
   const name=String(key);
   if(shared(this,name)){
    const flag=native.get.call(this,NORMAL_PREFIX+name);
    if(flag!==null)return flag;
    // A full storage quota may have prevented the current run from migrating.
   }
   return native.get.call(this,scope(name));
  }},
  setItem:{...Object.getOwnPropertyDescriptor(sp,'setItem'),value:function(key,value){
   const name=String(key);
   if(shared(this,name)){
    if(String(value)==='1')native.set.call(this,NORMAL_PREFIX+name,'1');
    return;
   }
   native.set.call(this,scope(name),value);
  }},
  // Light can add unlocks but cannot erase the common gallery. A full reset
  // in normal mode owns the shared flags. Clears never cross run boundaries.
  removeItem:{...Object.getOwnPropertyDescriptor(sp,'removeItem'),value:function(key){native.remove.call(this,scope(key));}},
  key:{...Object.getOwnPropertyDescriptor(sp,'key'),value:function(i){const key=scopedKeys(this)[Number(i)>>>0];return key===undefined?null:nameOf(key);}},
  length:{...Object.getOwnPropertyDescriptor(sp,'length'),get:function(){return scopedKeys(this).length;}},
  clear:{...Object.getOwnPropertyDescriptor(sp,'clear'),value:function(){for(const key of scopedKeys(this))if(key.startsWith(PREFIX))native.remove.call(this,key);}}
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
  if(!visible(event.storageArea,event.key))return;
  const copy=new StorageEvent('storage',{key:nameOf(event.key),oldValue:event.oldValue,
   newValue:event.newValue,url:event.url,storageArea:event.storageArea});
  emitted.add(copy);window.dispatchEvent(copy);
 },true);
 window.__SHINDO_FAITHFUL17_STORAGE_V816=true;
})();
