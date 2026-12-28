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

const uiRows=[["게임 설정","Settings","游戏设置","遊戲設定","ゲーム設定"],["닫기","Close","关闭","關閉","閉じる"],["배경음","Music","背景音乐","背景音樂","BGM"],["효과음","Sound effects","音效","音效","効果音"],["미리 듣기","Preview","试听","試聽","試聴"],["정지","Stop","停止","停止","停止"],["대사 출력 속도","Text speed","文字速度","文字速度","文字表示速度"],["느리게","Slow","慢","慢","遅い"],["보통","Normal","普通","普通","普通"],["빠르게","Fast","快","快","速い"],["즉시","Instant","即时","即時","即時"],["해금된 엔딩 보기","Ending Collection","结局图鉴","結局圖鑑","エンディング図鑑"],["버그 제보 페이지 바로가기","Report a bug","报告问题","回報問題","不具合報告"],["피드백 페이지 바로가기","Feedback","反馈","回饋","フィードバック"],["신도 라이트 모드","SHINDO Light Mode","神道轻松模式","神道輕鬆模式","神道ライトモード"],["전체 초기화","Reset all data","重置全部数据","重設全部資料","全データ初期化"],["크레딧","Credits","制作名单","製作名單","クレジット"],["게임으로 돌아가기","Return to game","返回游戏","返回遊戲","ゲームに戻る"],["후기 남기기","Leave a review","留下感想","留下感想","感想を書く"],["Q&A 바로가기","Q&A","问答","問答","Q&A"],["미해금 엔딩","Locked ending","未解锁结局","未解鎖結局","未解放エンディング"],["해금된 엔딩 수","Unlocked endings","已解锁结局数","已解鎖結局數","解放済みエンディング数"],["엔딩 표시 범위","Ending filter","结局筛选","結局篩選","エンディング絞り込み"],["제작진","Creators","制作团队","製作團隊","制作スタッフ"],["음원 크레딧","Music credits","音乐来源","音樂來源","音源クレジット"],["음원 크레딧 분류","Music category","音乐分类","音樂分類","音源分類"],["구원","Salvation","救赎","救贖","救済"],["도주","Flight","逃亡","逃亡","逃亡"],["심판","Judgment","审判","審判","審判"],["탈출","Escape","逃脱","逃脫","脱出"],["결속","Unity","羁绊","羈絆","結束"],["독고다이","Lone Wolf","独行","獨行","一匹狼"],["결렬","Breakdown","决裂","決裂","決裂"],["객기","Recklessness","鲁莽","魯莽","無謀"],["독실","Devotion","虔诚","虔誠","敬虔"],["통쾌","Catharsis","痛快","痛快","痛快"],["위반","Violation","违规","違規","違反"],["형제","Brotherhood","兄弟","兄弟","兄弟"],["순직","Fallen in Duty","殉职","殉職","殉職"],["복수","Revenge","复仇","復仇","復讐"],["휴거","Rapture","被提","被提","携挙"],["질시","Envy","嫉妒","嫉妒","嫉視"],["광신","Fanaticism","狂信","狂信","狂信"],["몰락","Downfall","沦落","淪落","没落"],["미달","Shortfall","未达","未達","未達"],["총살","Execution","枪决","槍決","銃殺"],["오판","Misjudgment","误判","誤判","誤判"],["해고","Dismissal","解雇","解僱","解雇"],["확인","OK","确认","確認","確認"],["다시보기","Replay","回顾","回顧","リプレイ"]];
uiRows.push(...[["브라우저 이용 안내","Browser recommendation","浏览器使用提示","瀏覽器使用提示","ブラウザのご案内"],["원활한 게임 플레이를 위해 Chrome 브라우저 이용을 권장합니다.","For the best gameplay experience, we recommend Chrome.","为获得流畅的游戏体验，建议使用 Chrome 浏览器。","為獲得流暢的遊戲體驗，建議使用 Chrome 瀏覽器。","快適にプレイするため、Chrome のご利用をおすすめします。"],["Chrome으로 열기","Open in Chrome","在 Chrome 中打开","在 Chrome 中開啟","Chrome で開く"],["현재 브라우저로 계속하기","Continue in this browser","继续使用当前浏览器","繼續使用目前的瀏覽器","現在のブラウザで続ける"],["게임 주소","Game URL","游戏网址","遊戲網址","ゲームのURL"],["주소 복사","Copy URL","复制网址","複製網址","URLをコピー"],["게임 주소 복사","Copy game URL","复制游戏网址","複製遊戲網址","ゲームのURLをコピー"],["게임 주소가 복사되었습니다. Chrome 주소창에 붙여넣어 주세요.","Game URL copied. Paste it into Chrome’s address bar.","游戏网址已复制，请粘贴到 Chrome 地址栏。","遊戲網址已複製，請貼到 Chrome 網址列。","URLをコピーしました。Chrome のアドレスバーに貼り付けてください。"],["자동 복사가 제한되었습니다. 주소를 길게 눌러 복사하거나 선택한 주소를 복사해 주세요.","Automatic copying is unavailable. Press and hold the URL or copy the selected text.","无法自动复制，请长按网址或复制选中的文字。","無法自動複製，請長按網址或複製選取的文字。","自動コピーが制限されています。URLを長押しするか、選択した文字列をコピーしてください。"],["Chrome이 열리지 않으면 아래 주소를 복사해 주세요.","If Chrome does not open, copy the URL below.","如果 Chrome 未打开，请复制下方网址。","若 Chrome 未開啟，請複製下方網址。","Chrome が開かない場合は、下のURLをコピーしてください。"],["UPDATE · 라이트 모드","UPDATE · Light Mode","更新 · 轻松模式","更新 · 輕鬆模式","UPDATE · ライトモード"],["라이트 모드가 추가되었습니다.","Light Mode is now available.","轻松模式现已推出。","輕鬆模式現已推出。","ライトモードが追加されました。"],["원하는 엔딩에 도달하기 어려우셨나요?","Having trouble reaching your desired ending?","难以达成想要的结局吗？","難以達成想要的結局嗎？","目指すエンディングになかなか辿り着けませんか？"],["라이트 모드에서는 어시스턴트의 안내를 통해 원하는 엔딩에 조금 더 쉽게 도달할 수 있습니다.","In Light Mode, the assistant helps you reach your desired ending more easily.","在轻松模式中，游戏助手将帮助你更轻松地达成目标结局。","在輕鬆模式中，遊戲助手將幫助你更輕鬆地達成目標結局。","ライトモードでは、アシスタントの案内で目指すエンディングに辿り着きやすくなります。"],["라이트 모드는 게임 설정에서 이용할 수 있습니다.","Light Mode is available in Settings.","可在游戏设置中使用轻松模式。","可在遊戲設定中使用輕鬆模式。","ライトモードはゲーム設定から利用できます。"],["모드별 진행 기록은 별도로 저장되며, 해금한 엔딩은 엔딩 도감에 공통으로 반영됩니다.","Progress is saved separately for each mode, but unlocked endings are shared in the Ending Collection.","各模式的进度分别保存，已解锁的结局则共享于结局图鉴。","各模式的進度分別儲存，已解鎖的結局則共用於結局圖鑑。","進行状況はモードごとに保存され、解放したエンディングは共通のエンディング図鑑に反映されます。"],["본 게임은 사망, 살해, 공포감을 주는 소재가 포함되어 있으니 플레이에 주의하시기 바랍니다.","This game contains death, murder, and frightening themes. Please exercise caution when playing.","本游戏包含死亡、杀害及恐怖题材，请谨慎游玩。","本遊戲包含死亡、殺害及恐怖題材，請謹慎遊玩。","本作には死亡、殺害、恐怖を伴う描写が含まれます。プレイの際はご注意ください。"],["본 게임에 등장하는 지명, 인물, 사건, 제품, 단체 등은 실제와 무관한 것으로 허구임을 밝힙니다.","All locations, characters, events, products, and organizations depicted in this game are fictional and unrelated to reality.","本游戏中的地名、人物、事件、产品及团体等均属虚构，与现实无关。","本遊戲中的地名、人物、事件、產品及團體等均屬虛構，與現實無關。","本作に登場する地名、人物、事件、製品、団体などは架空のものであり、現実とは一切関係ありません。"],["게임 시작 전 안내","Before you play","游戏开始前须知","遊戲開始前須知","プレイ前のご案内"],["게임 잠금 화면","Lock screen","游戏锁屏","遊戲鎖定畫面","ゲームのロック画面"],["메일함","Inbox","收件箱","收件匣","受信箱"],["성공적으로 메일이 발송되었습니다.","Email sent successfully.","邮件发送成功。","郵件傳送成功。","メールが正常に送信されました。"],["로그인하기","Log in","登录","登入","ログイン"],["잠금 화면으로 돌아가기","Return to lock screen","返回锁屏","返回鎖定畫面","ロック画面に戻る"],["힌트: 2016.OO.OO 우리 생일!","Hint: 2016.OO.OO Our birthday!","提示：2016.OO.OO 我们的生日！","提示：2016.OO.OO 我們的生日！","ヒント：2016.OO.OO 私たちの誕生日！"],["잠금 화면 비밀번호","Lock screen passcode","锁屏密码","鎖定畫面密碼","ロック画面のパスコード"],["새 메일이 도착했습니다!","You have new mail!","收到新邮件！","收到新郵件！","新着メールが届きました！"],["발신인: 카밀레교","Sender: Kamille Church","发件人：卡米勒教","寄件者：卡米勒教","差出人：カミレ教"],["메일함 바로가기","Open inbox","打开收件箱","開啟收件匣","受信箱を開く"],["아이디 또는 전화번호","Username or phone number","账号或手机号","帳號或電話號碼","IDまたは電話番号"],["비밀번호","Password","密码","密碼","パスワード"],["아이디 또는 비밀번호가 일치하지 않습니다. 입력한 정보를 다시 확인해 주세요.","Incorrect username or password. Please check your details.","账号或密码不正确，请重新确认。","帳號或密碼不正確，請重新確認。","IDまたはパスワードが一致しません。入力内容をご確認ください。"],["로그인 상태 유지","Keep me logged in","保持登录","保持登入","ログイン状態を保持"],["로그인","Log in","登录","登入","ログイン"],["취소","Cancel","取消","取消","キャンセル"]]);
const uiMap=new Map(uiRows.map(r=>[r[0],r]));
const uiTextState=new WeakMap(),uiAttrState=new WeakMap();
function uiTranslate(s){
 const row=uiMap.get(s);
 if(row)return row[codes.indexOf(language)];
 const match=s.match(/^(신도 라이트 모드)( · (?:ON|OFF))$/);
 return match?uiMap.get(match[1])[codes.indexOf(language)]+match[2]:s;
}
function uiScan(root){
 if(!root)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let n;
 while(n=walker.nextNode()){
  const p=n.parentElement;if(!p||p.closest('.v902-language,script,style,textarea,input,svg'))continue;
  const prev=uiTextState.get(n),source=prev&&n.data===prev.output?prev.source:n.data;
  const trimmed=source.trim(),translated=uiTranslate(trimmed);
  const output=trimmed?source.replace(trimmed,translated):source;
  if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.value=source;
  uiTextState.set(n,{source,output});if(n.data!==output)n.data=output;
 }
 for(const el of [root,...root.querySelectorAll('[aria-label],[title]')]){
  if(el.closest('.v902-language'))continue;
  let state=uiAttrState.get(el)||{};
  for(const key of ['aria-label','title']){
   const current=el.getAttribute(key);if(current===null)continue;
   const prev=state[key],source=prev&&current===prev.output?prev.source:current;
   const output=uiTranslate(source);state[key]={source,output};
   if(current!==output)el.setAttribute(key,output);
  }
  uiAttrState.set(el,state);
 }
}
function refreshUI(){for(const root of document.querySelectorAll('#sh-settings-overlay,.v739-collection,.v836-unlock-notice,#shindo-chrome-guide,#shindo-light-update-v897,#fiction-disclaimer,#svter-lock,#kamille-newmail-toast,#login-page'))uiScan(root);}
function startUI(){refreshUI();new MutationObserver(records=>{
 if(records.some(r=>{const el=r.target.nodeType===1?r.target:r.target.parentElement;return el?.closest('#sh-settings-overlay,.v739-collection,.v836-unlock-notice,#shindo-chrome-guide,#shindo-light-update-v897,#fiction-disclaimer,#svter-lock,#kamille-newmail-toast,#login-page')||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('#sh-settings-overlay,.v739-collection,.v836-unlock-notice,#shindo-chrome-guide,#shindo-light-update-v897,#fiction-disclaimer,#svter-lock,#kamille-newmail-toast,#login-page')||n.querySelector('#sh-settings-overlay,.v739-collection,.v836-unlock-notice,#shindo-chrome-guide,#shindo-light-update-v897,#fiction-disclaimer,#svter-lock,#kamille-newmail-toast,#login-page')));}))refreshUI();
}).observe(document.body,{subtree:true,childList:true,characterData:true});}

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
 refreshUI();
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
function init(){startUI();mount(document.querySelector('#svter-lock .lock-content'),'lock');}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
