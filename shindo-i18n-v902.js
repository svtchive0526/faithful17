/* SHINDO V902 localization pilot. Load BEFORE the V816 storage scope. */
(()=>{
'use strict';
const KEY='__faithful17_i18n_preference_v1__';
const codes=['ko','en','zh-CN','zh-TW','ja'];
const names=['한국어','English','简体中文','繁體中文','日本語'];
const speakerNames={
  '김봉봉':['Kim Bongbong','金奉奉','金奉奉','キム・ボンボン'],
  '주인공':['Protagonist','主角','主角','主人公'],
  '승철':['Seungcheol','胜澈','勝澈','スンチョル'],
  '지훈':['Jihoon','知勋','知勳','ジフン']
};
const labels={
  ko:['언어 (번역 시안)','도입부 48개만 번역됨 · 다음 대사부터 적용'],
  en:['Language (translation preview)','Opening 48 lines only · applies to the next line'],
  'zh-CN':['语言（翻译预览）','仅翻译开场48条文本 · 从下一句起生效'],
  'zh-TW':['語言（翻譯預覽）','僅翻譯開場48條文字 · 從下一句起生效'],
  ja:['言語（翻訳プレビュー）','冒頭48件のみ翻訳済み・次の台詞から反映']
};
// Capture native methods before the normal/light storage prefix is installed.
// The locale preference is independent of both story saves and ending flags.
const nativeGet=Storage.prototype.getItem,nativeSet=Storage.prototype.setItem;
let language='ko';
try{const stored=nativeGet.call(localStorage,KEY);if(codes.includes(stored))language=stored;}catch(_){}
const catalog=new Map((window.SHINDO_pilotCatalogV902||[]).map(row=>[row.index,row]));
const mounts=new Set();
function getLanguage(){return language;}
function updateMount(m){
 const [title,note]=labels[language];m.title.textContent=title;m.title.lang=language;
 m.note.textContent=note;m.note.lang=language;m.select.value=language;
}
function setLanguage(value){
 if(!codes.includes(value))return false;
 language=value;
 try{nativeSet.call(localStorage,KEY,value);}catch(_){}
 for(const m of mounts){if(m.row.isConnected)updateMount(m);else mounts.delete(m);}
 return true;
}
function mount(parent,place){
 if(!parent||parent.querySelector(':scope > .v902-language'))return;
 const row=document.createElement('div');row.className='v902-language v902-language-'+place;
 const id='v902-language-'+place;
 const title=document.createElement('label');title.htmlFor=id;
 const select=document.createElement('select');select.id=id;select.setAttribute('aria-describedby',id+'-note');
 codes.forEach((code,i)=>{const option=document.createElement('option');option.value=code;option.lang=code;option.textContent=names[i];select.append(option);});
 const note=document.createElement('small');note.id=id+'-note';
 row.append(title,select,note);
 if(place==='settings'){const head=parent.querySelector('.head');if(head)head.after(row);else parent.prepend(row);}
 else parent.append(row);
 const m={row,title,select,note};mounts.add(m);updateMount(m);
 select.addEventListener('change',()=>setLanguage(select.value));
 // Keep language interaction from advancing a scene or opening the PIN screen.
 for(const event of ['click','pointerdown','pointerup','touchstart','touchend','keydown','keyup']){
  row.addEventListener(event,e=>e.stopPropagation());
 }
}
function lookup(scene,index,source){
 if(language==='ko')return null;
 const row=catalog.get(index);
 if(!row||row.kind!==scene.kind||row.speaker!==(scene.speaker||'')||row.ko!==scene.text||row.ko!==source)return null;
 return row[language]?row:null;
}
function resetLang(node){if(node?.hasAttribute('data-v902-lang')){node.removeAttribute('lang');node.removeAttribute('data-v902-lang');}}
function markLang(node){node.lang=language;node.setAttribute('data-v902-lang','1');}
function transition(node,scene,index,source){
 resetLang(node);const row=lookup(scene,index,source);
 if(!row)return source;
 markLang(node);return row[language];
}
function dialogue(content,speaker,scene,index){
 resetLang(content);resetLang(speaker);
 const row=lookup(scene,index,content.textContent);
 if(!row)return false;
 const translated=row[language];
 // Bilingual, blurred, masked and unexpected markup is not translated by the pilot.
 // The opening time-limit line is the only supported inline emphasis.
 if(content.children.length){
  if(!row.strong||content.children.length!==1||content.firstElementChild.tagName!=='STRONG'||content.firstElementChild.textContent!==row.strong.ko)return false;
  const term=row.strong[language],at=translated.indexOf(term);
  if(at<0)return false;
  const emphasis=content.firstElementChild.cloneNode(false);emphasis.textContent=term;
  content.replaceChildren(document.createTextNode(translated.slice(0,at)),emphasis,document.createTextNode(translated.slice(at+term.length)));
 }else{
  if(row.strong)return false;
  content.textContent=translated;
 }
 markLang(content);
 // Use only the already-visible name, never the underlying unrevealed character.
 const visible=speakerNames[speaker.textContent];
 if(visible){speaker.textContent=visible[codes.indexOf(language)-1];markLang(speaker);}
 return true;
}
window.SHINDO_i18nV902=Object.freeze({getLanguage,setLanguage,mount,dialogue,transition,lookup});
function init(){mount(document.querySelector('#svter-lock .lock-content'),'lock');}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
