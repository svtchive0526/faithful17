// Browser test for the V902 display adapter; no game/account access.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const fixture='<!doctype html><html lang="ko"><head><meta charset="utf-8"><script src="/i18n/pilot-catalog-v902.js"></script><script src="/shindo-i18n-v902.js"></script><script src="/faithful17-storage-v816.js"></script><link rel="stylesheet" href="/shindo-i18n-v902.css"></head><body><section id="svter-lock" style="position:fixed;inset:0;background:#333"><div class="lock-content" style="position:absolute;inset:0"></div></section><div id="settings" style="position:relative;width:300px;background:#222"><div class="head"></div></div><div id="shindo-vn"><div class="vn-speaker"></div><div class="vn-text"></div><div class="vn-center"></div></div></body></html>';
 await page.route('http://shindo-test.local/**',async route=>{
  const pathname=new URL(route.request().url()).pathname;
  if(pathname==='/'){await route.fulfill({contentType:'text/html;charset=utf-8',body:fixture});return;}
  const allowed=['/i18n/pilot-catalog-v902.js','/shindo-i18n-v902.js','/faithful17-storage-v816.js','/shindo-i18n-v902.css'];
  if(!allowed.includes(pathname)){await route.abort();return;}
  await route.fulfill({contentType:pathname.endsWith('.css')?'text/css;charset=utf-8':'application/javascript;charset=utf-8',body:fs.readFileSync(path.join(root,pathname.slice(1)),'utf8')});
 });
 await page.goto('http://shindo-test.local/');
 assert.equal(await page.locator('#v902-language-lock').inputValue(),'ko');
 await page.locator('#v902-language-lock').selectOption('ja');
 await page.evaluate(()=>SHINDO_i18nV902.mount(document.querySelector('#settings'),'settings'));
 assert.equal(await page.locator('#v902-language-settings').inputValue(),'ja');
 await page.locator('#v902-language-settings').selectOption('en');
 assert.equal(await page.locator('#v902-language-lock').inputValue(),'en');
 const result=await page.evaluate(()=>{
  const api=SHINDO_i18nV902,rows=SHINDO_pilotCatalogV902,content=document.querySelector('.vn-text'),speaker=document.querySelector('.vn-speaker'),center=document.querySelector('.vn-center');
  let checked=0;
  localStorage.setItem('shindo_ending_collection_v739_salvation','1');localStorage.setItem('shindo_story_started_v37','1');
  const before=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).sort().map(k=>[k,localStorage.getItem(k)]);
  function check(ok,msg){if(!ok)throw Error(msg);}
  for(const lang of ['en','zh-CN','zh-TW','ja','ko']){
   api.setLanguage(lang);
   for(const r of rows){
    const scene={kind:r.kind,text:r.ko,speaker:r.speaker};
    if(r.kind==='transition'){check(api.transition(center,scene,r.index,r.ko)===(lang==='ko'?r.ko:r[lang]),'transition '+lang);checked++;continue;}
    content.textContent=r.ko;speaker.textContent='??';
    if(r.strong){const i=r.ko.indexOf(r.strong.ko);const b=document.createElement('strong');b.textContent=r.strong.ko;content.replaceChildren(document.createTextNode(r.ko.slice(0,i)),b,document.createTextNode(r.ko.slice(i+r.strong.ko.length)));}
    api.dialogue(content,speaker,scene,r.index);
    check(content.textContent===(lang==='ko'?r.ko:r[lang]),'text '+lang+' '+r.index);
    check(speaker.textContent==='??','unknown speaker exposed');
    if(r.strong)check(content.querySelector('strong')?.textContent===r.strong[lang],'strong '+lang);
    checked++;
   }
  }
  api.setLanguage('en');const r=rows.find(r=>r.speaker==='승철');
  content.textContent=r.ko;speaker.textContent='승철';api.dialogue(content,speaker,{kind:r.kind,text:r.ko,speaker:r.speaker},r.index);
  check(speaker.textContent==='Seungcheol','revealed speaker');
  content.textContent='변경된 원문';check(!api.dialogue(content,speaker,{kind:r.kind,text:r.ko,speaker:r.speaker},r.index)&&content.textContent==='변경된 원문','stale translation');
  content.textContent='미번역 대사';check(!api.dialogue(content,speaker,{kind:'line',text:'미번역 대사'},1000),'fallback');
  check(!api.setLanguage('invalid'),'invalid locale');
  const after=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).sort().map(k=>[k,localStorage.getItem(k)]);
  check(JSON.stringify(before)===JSON.stringify(after),'game storage changed by localization');
  return {checked,storageUnchanged:true};
 });
 assert.equal(result.checked,240);
 // The source language preference persists on reload, even through the real scope shim.
 await page.reload();assert.equal(await page.locator('#v902-language-lock').inputValue(),'en');
 await page.evaluate(()=>SHINDO_lightSession.start('salvation'));await page.reload();
 assert.equal(await page.locator('#v902-language-lock').inputValue(),'en');
 assert.equal(await page.evaluate(()=>localStorage.getItem('shindo_ending_collection_v739_salvation')),'1');
 assert.equal(await page.evaluate(()=>localStorage.getItem('shindo_story_started_v37')),null);
 for(const width of [320,390,1280]){await page.setViewportSize({width,height:844});const box=await page.locator('.v902-language-lock').boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width+1);}
 assert.deepEqual(errors,[]);
 console.log('PASS',result,'mount/sync/reload/light scope/layout');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
