/* SHINDO V620 — shared game settings; independent of story saves. */
(()=>{
'use strict';
const KEY='shindo_game_settings_v620', defaults={bgm:100,sfx:100,speed:'보통',morningHint:false};
const bgmFiles=new Set(['arpeggios-with-strings-full.mp3','unnatural situation.mp3','chan_ending_bgm.mp3','gyeolsok-ending.mp3','tongkwae-ending.mp3','aftermath.mp3','soundtrack_horror_music.mp3','mingyu-route-bgm.mp3','megalix-tense-crossfade.mp3','spider_eyes_reversed.mp3','cryptic_sorrow.mp3','suspicious.mp3','megalix-mysterious.mp3','piano-and-violin-suspenseful.mp3','delosound-suspense.mp3','lifeinmotion.mp3','alban_gogh-echoes.mp3','harumachimusic-the-foggy.mp3','gregorquendel-satie.mp3','rapidentertainment-happy-.mp3','sonican-folk-music.mp3','vifotofreesounds-echoes.mp3','sonican-ambient-tension.mp3','mysterious-ambiance-music.mp3','sonican-ethereal.mp3','sonican-mystery.mp3','v688-hope.mp3','sb_hymn.mp3','hitslab-awkward-whimsical-comic-music-291917.mp3','alex_jauk-driving.mp3','ambient-background-track.mp3','precedes-the-light.mp3','suspence-horror-drone.mp3']);
const speeds={'느리게':50,'보통':30,'빠르게':15,'즉시':0};
const category=src=>{let name=String(src||'').split(/[?#]/)[0].split('/').pop();try{name=decodeURIComponent(name)}catch(_){}return bgmFiles.has(name.toLowerCase())?'bgm':'sfx'};
function read(){let raw={};try{raw=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(_){};const s={...defaults};for(const k of ['bgm','sfx'])if(typeof raw[k]==='number'&&Number.isFinite(raw[k]))s[k]=Math.round(Math.min(100,Math.max(0,raw[k])));if(Object.hasOwn(speeds,raw.speed))s.speed=raw.speed;s.morningHint=raw.morningHint===true;return s;}
let settings=read();const factor=k=>settings[k]/100;
const buses=new WeakMap(), liveBuses=new Set();
function destination(ctx,k='sfx'){
 let pair=buses.get(ctx);if(!pair){pair={};buses.set(ctx,pair)}
 if(!pair[k]){const gain=ctx.createGain();gain.gain.value=factor(k);gain.connect(ctx.destination);pair[k]=gain;liveBuses.add({ctx,k,gain});}
 return pair[k];
}
const mediaStates=new WeakMap(), liveMedia=new Set(), realmHooks=new WeakMap();
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1);
let iosCtx=null;
// iOS native media volume may be read-only. Same-origin ordinary audio can use
// a separate gesture-unlocked gain graph without changing the original cue gain.
function unlockIos(){if(!ios||settings.bgm===100&&settings.sfx===100)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;iosCtx??=new C();if(iosCtx.state==='suspended'||iosCtx.state==='interrupted')iosCtx.resume().then(apply).catch(()=>{});}catch(_){}}
for(const event of ['pointerdown','touchend','keydown','click'])window.addEventListener(event,unlockIos,{capture:true,passive:true});
function installMedia(w){
 const proto=w.HTMLMediaElement?.prototype, AudioEl=w.HTMLAudioElement;if(!proto||!AudioEl)return null;
 if(realmHooks.has(proto))return realmHooks.get(proto);
 const vd=Object.getOwnPropertyDescriptor(proto,'volume'),md=Object.getOwnPropertyDescriptor(proto,'muted'),play=proto.play;if(!vd?.get||!vd?.set||!md?.get||!md?.set)return null;
 const isAudio=a=>a instanceof AudioEl;
 function state(a){let s=mediaStates.get(a);if(!s){s={a,base:vd.get.call(a),muted:md.get.call(a),graph:false,vd,md};mediaStates.set(a,s);const off=()=>liveMedia.delete(s);a.addEventListener('pause',off);a.addEventListener('ended',off);a.addEventListener('error',off);a.addEventListener('playing',()=>{liveMedia.add(s);applyMedia(s)});}return s;}
 Object.defineProperty(proto,'volume',{...vd,get(){return isAudio(this)?state(this).base:vd.get.call(this)},set(value){if(!isAudio(this))return vd.set.call(this,value);const n=Number(value);if(!Number.isFinite(n)||n<0||n>1)return vd.set.call(this,value);const s=state(this);s.base=n;applyMedia(s);}});
 Object.defineProperty(proto,'muted',{...md,get(){return isAudio(this)?state(this).muted:md.get.call(this)},set(value){if(!isAudio(this))return md.set.call(this,value);const s=state(this);s.muted=!!value;applyMedia(s);}});
 proto.play=function(...args){if(!isAudio(this))return play.apply(this,args);const s=state(this);liveMedia.add(s);applyMedia(s);let p;try{p=play.apply(this,args);}catch(e){liveMedia.delete(s);throw e;}if(p?.catch)p.catch(()=>{if(this.paused)liveMedia.delete(s)});return p;};
 const hook={state};realmHooks.set(proto,hook);return hook;
}
function mediaState(a){return mediaStates.get(a)||realmHooks.get(a.ownerDocument.defaultView.HTMLMediaElement.prototype)?.state(a);}
function applyMedia(s){
 const a=s.a,k=category(a.src||a.currentSrc),f=s.graph?1:factor(k);
 try{
  // No rerouting of media which has (or may later acquire) a story-owned graph.
  // Cross-origin lockpick recordings stay native to avoid a silent CORS graph.
  if(ios&&iosCtx?.state==='running'&&!s.graph&&!s.manual&&!s.iosGain&&f!==1&&liveMedia.has(s)&&a.ownerDocument===document&&a.src&&new URL(a.src,location.href).origin===location.origin){
   const g=iosCtx.createGain();g.gain.value=s.base*f;
   const source=iosCtx.createMediaElementSource(a);source.connect(g);g.connect(iosCtx.destination);s.iosGain=g;
  }
 }catch(e){console.warn('[SHINDO settings] iOS media gain fallback:',e);s.manual=true;}
 try{if(s.iosGain){s.iosGain.gain.value=s.base*f;s.vd.set.call(a,1);}else s.vd.set.call(a,s.base*f);}catch(_){}
 try{s.md.set.call(a,s.muted||f===0);}catch(_){}
}
function manualMedia(a){const s=mediaState(a);if(s)s.manual=true;return a;}
function graphSource(ctx,a){const source=ctx.createMediaElementSource(a);const s=mediaState(a);if(s){s.graph=true;applyMedia(s);}return source;}

installMedia(window);
// Minigames are same-origin iframe documents. Attach before player interaction;
// their generated sounds and external recordings are all SFX.
const installedFrames=new WeakSet();
function installFrame(frame){try{const w=frame.contentWindow,doc=w.document;if(installedFrames.has(doc))return;installedFrames.add(doc);installMedia(w);const owned=new Set();w.addEventListener('pagehide',()=>{for(const b of liveBuses)if(owned.has(b.ctx))liveBuses.delete(b);for(const s of liveMedia)if(s.a.ownerDocument===doc)liveMedia.delete(s);});const proto=w.AudioNode?.prototype;if(!proto)return;const connect=proto.connect;proto.connect=function(target,...args){if(target===this.context.destination){owned.add(this.context);let pair=buses.get(this.context);if(!pair){pair={};buses.set(this.context,pair)}if(!pair.sfx){const g=this.context.createGain();g.gain.value=factor('sfx');connect.call(g,this.context.destination);pair.sfx=g;liveBuses.add({ctx:this.context,k:'sfx',gain:g});}return connect.call(this,pair.sfx,...args);}return connect.call(this,target,...args);};}catch(e){console.warn('[SHINDO settings] iframe audio',e);}}
document.addEventListener('load',e=>{const f=e.target;if(f?.tagName==='IFRAME'&&f.classList.contains('v454-lock-frame'))installFrame(f)},true);
function apply(){for(const b of liveBuses){if(b.ctx.state==='closed'){liveBuses.delete(b);continue;}try{b.gain.gain.value=factor(b.k)}catch(_){}}for(const s of liveMedia){if(s.a.paused||s.a.ended){liveMedia.delete(s);continue;}applyMedia(s);}sync();}
function set(k,value){if(k==='morningHint'){settings.morningHint=value===true;}else if(k==='speed'){if(!Object.hasOwn(speeds,value))return;settings.speed=value;}else if(k==='bgm'||k==='sfx'){const n=Number(value);if(!Number.isFinite(n))return;settings[k]=Math.round(Math.max(0,Math.min(100,n)));}else return;try{localStorage.setItem(KEY,JSON.stringify(settings))}catch(_){}unlockIos();apply();}
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){settings=read();apply();}});
let layer=null,lastFocus=null,priorOverflow='',sampleAudio=null,sampleTimer=null,sampleKind=null;
const $=id=>document.getElementById('sh-settings-'+id);
function sync(){if(!layer)return;const hint=$('morning-hint');if(hint){hint.firstChild.textContent='오전활동 인물 힌트 · '+(settings.morningHint?'ON':'OFF');hint.setAttribute('aria-pressed',String(settings.morningHint));}const lightButton=$('light');if(lightButton)lightButton.firstChild.textContent='신도 라이트 모드 · '+(window.SHINDO_lightSession?.active?'ON':'OFF');for(const k of ['bgm','sfx']){$(k).value=settings[k];$(k+'Val').textContent=settings[k]+'%';} $('speed').value=settings.speed;const label=$('bug-label');if(label)label.textContent=Date.now()>=Date.parse('2026-12-25T00:00:00+09:00')?'버그 제보 페이지 바로가기':'피드백 페이지 바로가기';}
// V624: previews own their media lifecycle; never stop story-owned audio.
function syncSampleButtons(){if(!layer)return;for(const button of layer.querySelectorAll('[data-sample]')){const active=sampleAudio!==null&&button.dataset.sample===sampleKind;button.textContent=active?'정지':'미리 듣기';button.setAttribute('aria-pressed',String(active));}}
function stopSample(expected){if(expected&&sampleAudio!==expected)return;const a=sampleAudio;sampleAudio=null;sampleKind=null;clearTimeout(sampleTimer);sampleTimer=null;if(a){liveMedia.delete(mediaStates.get(a));try{a.loop=false;a.pause();}catch(_){}try{a.removeAttribute('src');a.load();}catch(_){}}syncSampleButtons();}
function sample(k){if(sampleAudio&&sampleKind===k){stopSample();return;}stopSample();const file=k==='bgm'?'story-audio/megalix-mysterious.mp3':'browser-click.wav';const a=new Audio(file);sampleAudio=a;sampleKind=k;a.loop=false;a.volume=k==='bgm'?.25:.78;syncSampleButtons();const finish=()=>stopSample(a);const failed=()=>{if(sampleAudio!==a)return;finish();alert('미리 듣기 음원을 재생하지 못했습니다.');};a.addEventListener('ended',finish,{once:true});a.addEventListener('error',failed,{once:true});sampleTimer=setTimeout(finish,k==='bgm'?5000:2000);try{Promise.resolve(a.play()).then(()=>{if(sampleAudio!==a){try{a.pause();a.removeAttribute('src');a.load();}catch(_){}}},failed);}catch(_){failed();}}
window.addEventListener('pagehide',()=>stopSample());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSample();});
// V856: in-game, read-only ending collection; owns only settings UI nodes.
let v856Gallery=null,v856Detail=null,v856All=false,v856Groups=null,v856LastCard=null;
const v856Node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
function v856Button(cls,text,handler,label){const el=v856Node('button',cls,text);el.type='button';if(label)el.setAttribute('aria-label',label);el.addEventListener('click',handler);return el;}
function v856DismissDetail(focus=true){
 if(!v856Detail)return;
 v856Detail.remove();v856Detail=null;
 if(v856Gallery)v856Gallery.inert=false;
 if(focus&&v856LastCard?.isConnected)v856LastCard.focus({preventScroll:true});
 v856LastCard=null;
}
function v856ClearGallery(){
 v856DismissDetail(false);
 if(v856Gallery)v856Gallery.remove();
 v856Gallery=null;v856Groups=null;v856All=false;
 const panel=layer?.querySelector('.panel');if(panel)panel.hidden=false;
}
function v856BackToSettings(){v856ClearGallery();$('ending-gallery')?.focus({preventScroll:true});}
function v856OpenDetail(ending,card){
 if(!v856Gallery||v856Detail)return;
 v856LastCard=card;v856Gallery.inert=true;
 const detail=v856Node('section','v856-detail');detail.setAttribute('role','dialog');detail.setAttribute('aria-modal','true');detail.setAttribute('aria-labelledby','v856-detail-heading');
 const sheet=v856Node('div','v856-detail-sheet');
 const title=v856Node('h2','v856-detail-title',ending.name);title.id='v856-detail-heading';
 sheet.append(v856Node('div','v856-kicker','[신도] 엔딩 도감'),title);
 if(ending.art){const img=v856Node('img','v856-detail-art');img.alt=ending.name+' 엔딩 일러스트';img.decoding='async';img.onerror=()=>img.remove();sheet.append(img);img.src=ending.art;}
 sheet.append(v856Node('p','v856-desc',ending.description),v856Node('div','v856-stat-label','전체 엔딩 도달 횟수 중 이 엔딩의 비율'));
 const stat=v856Node('div','v856-stat','--.--%');sheet.append(stat);
 const replay=v856Button('v856-dark-button v856-replay-button','엔딩 다시보기',()=>{const fn=window.SHINDO_replayEndingV868;if(typeof fn==='function')fn(ending.id,ending.name);else alert('엔딩 다시 보기 기능을 불러오지 못했습니다. 페이지를 새로고침한 뒤 다시 시도해주세요.');});sheet.append(replay);const dismiss=v856Button('v856-dark-button','닫기',()=>v856DismissDetail());sheet.append(dismiss);
 detail.append(sheet);detail.addEventListener('click',e=>{if(e.target===detail)v856DismissDetail();});layer.append(detail);v856Detail=detail;dismiss.focus({preventScroll:true});
 // Public statistics read only. Ignore late results after the detail closes.
 Promise.resolve().then(()=>window.SHINDO_endingStatsV823?.percentage(ending.id)).then(value=>{if(v856Detail===detail&&detail.isConnected&&typeof value==='string'&&/^(?:100\.00|(?:[0-9]|[1-9][0-9])\.[0-9]{2})%$/.test(value))stat.textContent=value;}).catch(()=>{});
}
function v856Card(ending){
 if(!ending){
  const lock=v856Node('div','v856-card v856-locked');lock.setAttribute('role','img');lock.setAttribute('aria-label','미해금 엔딩');
  lock.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg>';return lock;
 }
 const card=v856Button('v856-card v856-open','',()=>v856OpenDetail(ending,card),ending.name+' 엔딩 상세');
 const thumb=v856Node('span','v856-thumb',ending.name),name=v856Node('span','v856-name',ending.name);
 const textOnly=()=>{card.classList.add('v856-text-only');name.hidden=true;};
 card.append(thumb,name);
 if(ending.art){
  const img=v856Node('img','v856-art');img.alt='';img.loading='lazy';img.decoding='async';img.hidden=true;
  img.onload=()=>{img.hidden=false;thumb.classList.add('v856-art-ready');};
  img.onerror=()=>{img.remove();textOnly();};
  thumb.append(img);img.src=ending.art;
 }else textOnly();
 return card;
}
function v856RenderGallery(){
 if(!v856Gallery||!v856Groups)return;
 const host=v856Gallery.querySelector('.v856-groups');host.replaceChildren();
 const first=v856Gallery.querySelector('[data-v856-filter="unlocked"]'),second=v856Gallery.querySelector('[data-v856-filter="all"]');
 first.setAttribute('aria-pressed',String(!v856All));second.setAttribute('aria-pressed',String(v856All));
 for(const [i,items] of v856Groups.entries()){
  const shown=v856All?items:items.filter(Boolean);
  if(!shown.length)continue;
  const group=v856Node('section','v856-group'),grid=v856Node('div','v856-cards'+(v856All?'':' v856-only-open'));
  group.append(v856Node('h3','',i===0?'진엔딩':'기타 엔딩'),grid);
  for(const ending of shown)grid.append(v856Card(ending));
  host.append(group);
 }
 if(!host.childElementCount)host.append(v856Node('p','v856-empty','아직 해금된 엔딩이 없습니다.'));
 v856Gallery.querySelector('.v856-body').scrollTop=0;
}
function v856OpenGallery(){
 if(!layer||layer.hidden||v856Gallery||v891Credits)return;
 let groups;
 try{groups=window.SHINDO_readEndingCollectionV856?.();}catch(_){}
 if(!Array.isArray(groups)||groups.length!==2||groups.some(items=>!Array.isArray(items))){alert('엔딩 도감을 불러올 수 없습니다. 잠시 후 다시 시도해주세요.');return;}
 stopSample();v856Groups=groups;v856All=false;
 const count=groups.flat().filter(Boolean).length,total=groups.reduce((sum,items)=>sum+items.length,0);
 const panel=layer.querySelector('.panel'),gallery=v856Node('section','v856-gallery');
 gallery.setAttribute('role','dialog');gallery.setAttribute('aria-modal','true');gallery.setAttribute('aria-labelledby','v856-gallery-heading');
 const header=v856Node('header','v856-head'),back=v856Button('v856-back','‹ 설정',v856BackToSettings,'설정으로 돌아가기'),title=v856Node('h2','','[신도] 엔딩 도감');title.id='v856-gallery-heading';
 header.append(back,title,v856Button('v856-close','×',close,'닫기'));
 const body=v856Node('div','v856-body'),progress=v856Node('div','v856-progress');progress.append(v856Node('span','','해금 현황'),v856Node('strong','',count+' / '+total));
 const meter=v856Node('div','v856-meter'),fill=v856Node('span');meter.setAttribute('role','progressbar');meter.setAttribute('aria-label','해금된 엔딩 수');meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',String(total));meter.setAttribute('aria-valuenow',String(count));fill.style.width=(total?count/total*100:0)+'%';meter.append(fill);
 const tabs=v856Node('div','v856-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','엔딩 표시 범위');
 const unlocked=v856Button('','해금된 엔딩 ('+count+')',()=>{v856All=false;v856RenderGallery();});unlocked.dataset.v856Filter='unlocked';
 const all=v856Button('','전체 엔딩 ('+total+')',()=>{v856All=true;v856RenderGallery();});all.dataset.v856Filter='all';tabs.append(unlocked,all);
 body.append(progress,meter,tabs,v856Node('div','v856-groups'));
 const footer=v856Node('footer','v856-foot');footer.append(v856Button('v856-dark-button','게임으로 돌아가기',close));
 gallery.append(header,body,footer);
 panel.hidden=true;layer.append(gallery);v856Gallery=gallery;v856RenderGallery();back.focus({preventScroll:true});
}

/* V891 — static credits; no playback, links or save-state access. */
const v891Creators=[["기획/개발","SVTCHIVE","@svtchive0526"],["스크립트/스토리작가","비행","@m17nightflight"],["일러스트/스토리보조","안경처돌이","@angyeongcheodol"]];
const v891CreditGroups={
 theme:[["장소 테마",[["본당","Echoes from an old monastery","Alban_Gogh","Pixabay"],["기도관","The Foggy City","HarumachiMusic","Pixabay"],["예술당","Satie – Gnossienne No. 1","GregorQuendel (원곡: Erik Satie)","Pixabay"],["생활관","Happy Mysterious Piano Relaxation","RapidEntertainment","Pixabay"],["공양실","Folk Music – Sentimental Longing","Sonican","Pixabay"],["고해소","Atmospheric Mysterious Ambiance Music","TheoJT","Pixabay"],["고해소","Tense Ambient Soundscape 2","Megalix","Pixabay · 구간 편집"],["교주실","Shadows on the Keys (piano and violin suspenseful)","Surprising_Media","Pixabay"]]],["공통 및 스토리 테마",[["새벽기도","Echoes","VifotoFreeSounds","Pixabay"],["공양제","AMB – Haunting Choir Voices – Ambient Background Track","Fronbondi_Skegs","Pixabay"],["오후활동","Ambient Tension","Sonican","Pixabay"],["3일차 밤","Dark Drone Intrigue (Suspence Horror Drone)","Rockot","Pixabay"],["민규 스토리","The Long Dark","Scott Buckley","Scott Buckley Music Library · CC BY 4.0 · 구간 편집"],["탈출 테마","Suspense Pulse Tense Music","DELOSound","Pixabay"],["경찰 루트","Mystery in Tension","Sonican","Pixabay"],["차량 이동","Driving Ambience Transporter","Alex_Jauk","Pixabay · 환경음"]]]],
 ending:[["진엔딩",[["구원 · 도주","Life in Motion","Scott Buckley","Scott Buckley Music Library · CC BY 4.0"],["도주","Ethereal","Sonican","Pixabay"],["심판 · 탈출","A Kind of Hope","Scott Buckley","Scott Buckley Music Library · CC BY 4.0"],["탈출","Hymn","Scott Buckley","Scott Buckley Music Library · CC BY 4.0"]]],["기타 엔딩",[["결렬 · 위반 · 오판","CREEPY AMBIENT (Minimal & Slow) 4","Horror-Music-Soundtrack","Pixabay · 위반 구간 재생 속도 편집"],["질시","Unsteady Piano","Some Weirdo","OpenGameArt · CC0"],["통쾌","なにこれ？","こばっと (Kobat)","OpenTracks (DOVA-SYNDROME)"],["결속","Inside the Dying Room","Yosuke Matsuura (松浦洋介)","OpenTracks (DOVA-SYNDROME) · 구간 편집"],["형제","Aftermath","Kevin MacLeod","Incompetech · CC BY 4.0 · 구간 편집"],["순직","Spider Eyes","Kevin MacLeod","Incompetech · CC BY 4.0 · 역재생 편집"],["몰락","Suspicious","leberch","Pixabay"],["복수","Cryptic Sorrow","Kevin MacLeod","Incompetech · CC BY 4.0"],["휴거","Mysterious Dark Background – Atmospheric Ambient Soundscape","Megalix","Pixabay"],["광신도","Religious Mystery – Dark Day Precedes The Light","DPatterson_Composer","Pixabay"],["미달","Intriguing Cinematic Piano Arpeggios with Strings FULL","zec53","Pixabay"],["미달","Unnatural Situation","Kevin MacLeod","Incompetech · CC BY 4.0"],["객기","Awkward Whimsical Comic Music","HitsLab","Pixabay"]]]]
};
let v891Credits=null;
function v891ClearCredits(){
 if(!v891Credits)return;
 v891Credits.remove();v891Credits=null;
 const panel=layer?.querySelector('.panel');if(panel)panel.hidden=false;
}
function v891BackToSettings(){v891ClearCredits();$('credits')?.focus({preventScroll:true});}
function v891OpenCredits(){
 if(!layer||layer.hidden||v856Gallery||v891Credits)return;
 stopSample();
 const panel=layer.querySelector('.panel'),view=v856Node('section','v856-gallery v891-credits');
 view.setAttribute('role','dialog');view.setAttribute('aria-modal','true');view.setAttribute('aria-labelledby','v891-credits-heading');
 const header=v856Node('header','v856-head'),back=v856Button('v856-back','‹ 설정',v891BackToSettings,'설정으로 돌아가기'),title=v856Node('h2','','크레딧');title.id='v891-credits-heading';
 header.append(back,title,v856Button('v856-close','×',close,'닫기'));
 const body=v856Node('div','v856-body'),creators=v856Node('section','v891-creator-section');
 const creatorsTitle=v856Node('h3','v891-section-title','제작진');creatorsTitle.id='v891-creators-title';creators.setAttribute('aria-labelledby',creatorsTitle.id);
 const creatorList=v856Node('ul','v891-creators');
 for(const [role,name,handle] of v891Creators){
  const item=v856Node('li','v891-creator'),person=v856Node('div','v891-person');
  person.append(v856Node('strong','v891-person-name',name),v856Node('span','v891-handle',handle));
  item.append(v856Node('span','v891-role',role),person);creatorList.append(item);
 }
 creators.append(creatorsTitle,creatorList);
 const music=v856Node('section','v891-music'),musicTitle=v856Node('h3','v891-section-title','음원 크레딧');musicTitle.id='v891-music-title';music.setAttribute('aria-labelledby',musicTitle.id);
 const tabs=v856Node('div','v856-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','음원 크레딧 분류');
 const list=v856Node('div','v891-track-groups');list.id='v891-track-groups';
 const theme=v856Button('','테마별',()=>render('theme')),ending=v856Button('','엔딩별',()=>render('ending'));
 for(const tab of [theme,ending])tab.setAttribute('aria-controls',list.id);tabs.append(theme,ending);
 function render(key){
  theme.setAttribute('aria-pressed',String(key==='theme'));ending.setAttribute('aria-pressed',String(key==='ending'));
  list.replaceChildren();
  for(const [heading,tracks] of v891CreditGroups[key]){
   const group=v856Node('section','v891-track-group'),groupTitle=v856Node('h4','v891-group-title',heading),ul=v856Node('ul','v891-track-list');
   group.append(groupTitle,ul);
   for(const [usage,track,artist,source] of tracks){
    const item=v856Node('li','v891-track'),description=v856Node('div','v891-track-description');
    description.append(v856Node('strong','v891-track-title',track),v856Node('span','v891-artist',artist),v856Node('span','v891-source',source));
    item.append(v856Node('span','v891-usage',usage),description);ul.append(item);
   }
   list.append(group);
  }
  list.append(v856Node('p','v891-license-note','CC BY 4.0 라이선스: creativecommons.org/licenses/by/4.0/'));
 }
 music.append(musicTitle,tabs,list);body.append(creators,music);
 const footer=v856Node('footer','v856-foot');footer.append(v856Button('v856-dark-button','게임으로 돌아가기',close));
 view.append(header,body,footer);panel.hidden=true;layer.append(view);v891Credits=view;render('theme');back.focus({preventScroll:true});
}

function build(){if(layer)return;layer=document.createElement('div');layer.id='sh-settings-overlay';layer.hidden=true;layer.innerHTML="<section class=\"panel\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"sh-settings-heading\"><div class=\"head\"><h2 id=\"sh-settings-heading\">게임 설정</h2><button class=\"close\" id=\"sh-settings-close\" aria-label=\"닫기\">×</button></div><hr class=\"sep\"><div class=\"line\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 18V5l12-2v13\"/><ellipse cx=\"6\" cy=\"18\" rx=\"3\" ry=\"3\"/><ellipse cx=\"18\" cy=\"16\" rx=\"3\" ry=\"3\"/></svg><label for=\"sh-settings-bgm\">배경음</label><span class=\"value\" id=\"sh-settings-bgmVal\">100%</span><button class=\"sample\" data-sample=\"bgm\">미리 듣기</button></div><input class=\"range\" id=\"sh-settings-bgm\" type=\"range\" min=\"0\" max=\"100\" value=\"100\"><div class=\"line\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\"><path d=\"M3 9v6h4l5 4V5L7 9H3zM15 9q4 3 0 6M18 6q7 6 0 12\"/></svg><label for=\"sh-settings-sfx\">효과음</label><span class=\"value\" id=\"sh-settings-sfxVal\">100%</span><button class=\"sample\" data-sample=\"sfx\">미리 듣기</button></div><input class=\"range\" id=\"sh-settings-sfx\" type=\"range\" min=\"0\" max=\"100\" value=\"100\"><hr class=\"sep\"><div class=\"line\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\"><path d=\"M4 4h16v12H9l-5 4zM8 8h8M8 12h5\"/></svg><label for=\"sh-settings-speed\">대사 출력 속도</label><select class=\"speed\" id=\"sh-settings-speed\"><option>느리게</option><option selected>보통</option><option>빠르게</option><option>즉시</option></select></div><hr class=\"sep\"><button type=\"button\" class=\"action\" id=\"sh-settings-ending-gallery\">해금된 엔딩 보기<span class=\"arrow\" aria-hidden=\"true\">›</span></button><button type=\"button\" class=\"action\" id=\"sh-settings-bug-report\"><span id=\"sh-settings-bug-label\">버그 제보 페이지 바로가기</span><span class=\"arrow\" aria-hidden=\"true\">›</span></button><button type=\"button\" class=\"action\" id=\"sh-settings-light\">신도 라이트 모드<span class=\"arrow\" aria-hidden=\"true\">›</span></button><button class=\"action danger\" id=\"sh-settings-reset\">전체 초기화<span class=\"arrow danger\">›</span></button><button type=\"button\" class=\"action\" id=\"sh-settings-credits\">크레딧<span class=\"arrow\" aria-hidden=\"true\">›</span></button></section>";document.body.append(layer);
 const hint=document.createElement('button');hint.type='button';hint.className='action';hint.id='sh-settings-morning-hint';hint.textContent='오전활동 인물 힌트';hint.addEventListener('click',()=>set('morningHint',!settings.morningHint));$('light').after(hint);
 window.SHINDO_playerBackupV861?.mount(layer.querySelector('.panel'));
 for(const k of ['bgm','sfx'])$(k).addEventListener('input',()=>set(k,$(k).value));$('speed').addEventListener('change',()=>set('speed',$('speed').value));layer.querySelectorAll('[data-sample]').forEach(b=>b.addEventListener('click',()=>sample(b.dataset.sample)));$('close').addEventListener('click',close);$('light').addEventListener('click',()=>{if(window.SHINDO_openLight){close();window.SHINDO_openLight();}});$('ending-gallery').addEventListener('click',v856OpenGallery);$('credits').addEventListener('click',v891OpenCredits);layer.addEventListener('click',e=>{if(e.target===layer)close();});$('bug-report').addEventListener('click',()=>{if(typeof window.SHINDO_openFeedback!=='function'){alert('현재 제보 페이지를 열 수 없습니다. 잠시 후 다시 시도해주세요.');return;}close();window.SHINDO_openFeedback();});$('reset').addEventListener('click',()=>{if(typeof window.SHINDO_requestFullResetV498!=='function'){alert('현재 전체 초기화를 실행할 수 없습니다.');return;}if(!confirm('지금까지의 모든 플레이 기록, 저장기록 및 대화 스크립트가 삭제되며 복구할 수 없습니다. 신도 타이틀 화면으로 돌아가시겠습니까?'))return;try{stopSample();window.SHINDO_requestFullResetV498();}catch(e){alert('전체 초기화를 시작하지 못했습니다. 다시 시도해 주세요.');}});sync();}
function open(){build();if(!layer.hidden)return;lastFocus=document.activeElement;priorOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';layer.hidden=false;sync();$('close').focus({preventScroll:true});}
function close(){if(!layer||layer.hidden)return;stopSample();v891ClearCredits();v856ClearGallery();layer.hidden=true;window.dispatchEvent(new Event('shindo-settings-closed-v861'));document.documentElement.style.overflow=priorOverflow;lastFocus?.focus?.({preventScroll:true});}
document.addEventListener('keydown',e=>{if(!layer||layer.hidden)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(v856Detail)v856DismissDetail();else if(v856Gallery)v856BackToSettings();else if(v891Credits)v891BackToSettings();else close();return;}if(e.key==='Tab'){const root=v856Detail||v856Gallery||v891Credits||layer.querySelector('.panel');const nodes=[...root.querySelectorAll('button,input,select')].filter(el=>!el.disabled&&el.getClientRects().length);const a=nodes[0],b=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus();}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus();}}e.stopPropagation();},true);
window.SHINDO_settings={open,close,get:()=>({...settings}),set,category,destination,manualMedia,graphSource,typingDelay:()=>speeds[settings.speed],isOpen:()=>!!layer&&!layer.hidden};
window.SHINDO_openSettings=open;

// V621: shared settings entry point, outside the story's click-to-advance surface.
function mountIngameSettings(){
 const vn=document.getElementById('shindo-vn');
 if(!vn||document.getElementById('shindo-ingame-settings'))return;
 const gear=document.createElement('button');gear.type='button';gear.id='shindo-ingame-settings';
 gear.setAttribute('aria-label','게임 설정');gear.title='게임 설정';
 gear.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.08A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.08A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.08A1.65 1.65 0 0 0 15 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.08A1.65 1.65 0 0 0 19.4 15Z"/></svg>`;
 vn.after(gear);
 for(const type of ['pointerdown','pointerup','touchstart','touchend','keydown','keyup'])gear.addEventListener(type,e=>e.stopPropagation());
 gear.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open();});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountIngameSettings,{once:true});else mountIngameSettings();

})();
