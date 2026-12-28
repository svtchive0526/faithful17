// Dependency-free unit test of the display adapter with a minimal DOM double.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
class Element{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.childNodes=[];this.attrs=new Map();this._text='';this.isConnected=true;this.lang='';}
 get children(){return this.childNodes.filter(n=>n instanceof Element)}
 get firstElementChild(){return this.children[0]}
 get textContent(){return this._text+this.childNodes.map(n=>n.textContent).join('')}
 set textContent(t){this._text=String(t);this.childNodes=[]}
 append(...nodes){this.childNodes.push(...nodes)}
 replaceChildren(...nodes){this._text='';this.childNodes=nodes}
 setAttribute(k,v){this.attrs.set(k,v)}
 hasAttribute(k){return this.attrs.has(k)}
 removeAttribute(k){this.attrs.delete(k);if(k==='lang')this.lang=''}
 cloneNode(){const n=new Element(this.tagName);n.attrs=new Map(this.attrs);return n}
 querySelector(){return null}
 addEventListener(){}
}
class Storage{
 constructor(){this.map=new Map()}
 getItem(k){return this.map.get(k)??null}
 setItem(k,v){this.map.set(k,String(v))}
}
const store=new Storage(),document={readyState:'loading',addEventListener(){},createTextNode(text){return {textContent:text}},createElement(tag){return new Element(tag)}};
const context=vm.createContext({window:{},Storage,localStorage:store,document});
for(const p of ['i18n/pilot-catalog-v902.js','shindo-i18n-v902.js'])vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context);
const api=context.window.SHINDO_i18nV902,rows=context.window.SHINDO_pilotCatalogV902;
const c=new Element(),s=new Element(),center=new Element();
let count=0;
store.setItem('game-progress','keep');store.setItem('ending-record','keep');
for(const lang of ['en','zh-CN','zh-TW','ja','ko']){
 assert.equal(api.setLanguage(lang),true);
 for(const r of rows){
  const scene={kind:r.kind,text:r.ko,speaker:r.speaker};
  if(r.kind==='transition'){assert.equal(api.transition(center,scene,r.index,r.ko),r[lang]);count++;continue;}
  c.textContent=r.ko;s.textContent='??';
  if(r.strong){const start=r.ko.indexOf(r.strong.ko),b=new Element('strong');b.textContent=r.strong.ko;c.replaceChildren(document.createTextNode(r.ko.slice(0,start)),b,document.createTextNode(r.ko.slice(start+r.strong.ko.length)));}
  assert.equal(api.dialogue(c,s,scene,r.index),lang!=='ko');assert.equal(c.textContent,r[lang]);assert.equal(s.textContent,'??');
  if(r.strong)assert.equal(c.firstElementChild.textContent,r.strong[lang]);
  count++;
 }
}
api.setLanguage('en');const r=rows.find(r=>r.speaker==='승철');const scene={kind:r.kind,text:r.ko,speaker:r.speaker};
c.textContent=r.ko;s.textContent='승철';assert.equal(api.dialogue(c,s,scene,r.index),true);assert.equal(s.textContent,'Seungcheol');
c.textContent='changed';assert.equal(api.dialogue(c,s,scene,r.index),false);assert.equal(c.textContent,'changed');
c.textContent=r.ko;assert.equal(api.dialogue(c,s,scene,9999),false);assert.equal(c.textContent,r.ko);
assert.equal(api.setLanguage('invalid'),false);assert.equal(store.getItem('game-progress'),'keep');assert.equal(store.getItem('ending-record'),'keep');
assert.equal(store.getItem('__faithful17_i18n_preference_v1__'),'en');assert.equal(count,240);
console.log('PASS: '+count+' render cases; emphasis, masked/revealed names, nonmatching fallback, locale preference and unchanged sample game keys');
