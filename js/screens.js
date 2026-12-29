'use strict';
function show(name){
 for(const k in screens)screens[k].classList.toggle('on',k===name);
 hint.classList.remove('show');
 const m=name==='select'?1:0;
 if(m!==menuMode){menuMode=m;menuDirty=true}
}
function setMode(inGame){
 stageEl.classList.toggle('game',inGame);
}
function firstUncleared(){
 for(let i=0;i<TOTAL;i++)if(!save.cleared[i])return i;
 return TOTAL-1;
}
function setTheme(w){
 themeIdx=w;bgmWorld=w;
 bgDirty=true;menuDirty=true;
}
function go(fn){
 if(busy)return;
 busy=true;
 fadeEl.classList.add('on');
 setTimeout(()=>{
  fn();
  fadeEl.classList.remove('on');
  busy=false;
 },180);
}
function toTitle(){
 state=MENU;setMode(false);clearInput();wake(false);
 setTheme(0);
 saveInfo.textContent=saveText();
 show('title');
}
function toSelect(){
 state=MENU;setMode(false);clearInput();wake(false);
 selWorld=Math.floor(firstUncleared()/PER);
 setTheme(selWorld);
 refreshSelect(true);
 show('select');
}
function loadStage(s,att,W,H){
 stageIdx=s;
 setTheme(Math.floor(s/PER));
 buildRoom(s,att,W,H);
 deaths=0;stageTime=0;gameT=0;
 pL.fill(0);rL.fill(0);tL.fill(0);rpL.fill(0);
 shake=0;flashA=0;zoomT=0;zoomK=1;
 resetRun();
 camX=camTx();camY=camTy();
 fitRoom();
}
function showHint(t,ms){
 hint.textContent=t;
 hint.classList.add('show');
 hintTimer=setTimeout(()=>hint.classList.remove('show'),ms);
}
let land0=false;
function startStage(s,d){
 const land=cssW>=cssH;
 land0=land&&!VS;
 daily=!!d;
 vcols=land?20:15;vrows=land?15:20;
 const dm=roomDims(land0,s);
 if(VS){vcols=Math.min(vcols,dm[0]);vrows=Math.min(vrows,dm[1])}
 loadStage(s,(land0?ATT_L:ATT_P)[s],dm[0],dm[1]);
 clearInput();
 hudStage.textContent=(daily?'🔥 ':'')+(Math.floor(s/PER)+1)+'-'+(s%PER+1);
 setMode(true);
 show('');
 state=INTRO;introT=0;
 wake(true);
 showBanner('방 '+(Math.floor(s/PER)+1)+'-'+(s%PER+1));
 sfx.tick();
 clearTimeout(hintTimer);
 if(s===0&&!save.cleared[0])showHint('화면 왼쪽 · 오른쪽을 누르면 막내가 움직여요',6000);
 else if(nWind>0&&!(save.seen&1)){
  save.seen|=1;writeSave();
  showHint('선풍기 구역: 바람 부는 쪽으로 밀려나요',5000);
 }else if(nWarp>0&&!(save.seen&2)){
  save.seen|=2;writeSave();
  showHint('보라색 옷장으로 들어가면 초록색 옷장으로 나와요',5000);
 }else if(nJelly>0&&!(save.seen&4)){
  save.seen|=4;writeSave();
  showHint('엄마 짐볼을 밟으면 천장까지 튀어요',5000);
 }else if(nBlink>0&&!(save.seen&8)){
  save.seen|=8;writeSave();
  showHint('빨간 레고는 나타났다 사라져요. 밟으면 끝장',5000);
 }else if(nBeat>0&&!(save.seen&16)){
  save.seen|=16;writeSave();
  showHint('쿵짝 TV: 켜진 TV만 밟을 수 있어요',5000);
 }else hint.classList.remove('show');
}
function pauseGame(){
 if(VS){vsQuit();return}
 if(state!==PLAY&&state!==DEAD&&state!==INTRO)return;
 prevState=state;state=PAUSE;
 clearInput();
 show('pause');
}
function resumeGame(){
 if(state!==PAUSE)return;
 state=prevState;last=performance.now()*0.001;
 show('');
}

const stBtn=[],stNum=[],stLab=[],stLock=[];
let lastSwipe=0;
function buildSelectUi(){
 for(let i=0;i<PER;i++){
  const b=document.createElement('button');
  b.className='st';
  b.style.setProperty('--i',i);
  const n=document.createElement('span'),l=document.createElement('span'),k=document.createElement('span');
  n.className='n ol';l.className='l ol';k.className='lk';
  b.appendChild(n);b.appendChild(l);b.appendChild(k);
  b.addEventListener('click',()=>{
   if(performance.now()-lastSwipe<260)return;
   sfx.click();
   const s=selWorld*PER+i;
   go(()=>startStage(s));
  });
  gridEl.appendChild(b);stBtn.push(b);stNum.push(n);stLab.push(l);stLock.push(k);
 }
}
function refreshSelect(anim){
 wName.textContent=THEMES[selWorld].world;
 let n=0;
 const cur=firstUncleared();
 for(let i=0;i<PER;i++){
  const s=selWorld*PER+i;
  const open=i===0||save.cleared[s-1]===1;
  if(save.cleared[s])n++;
  stBtn[i].disabled=!open;
  stBtn[i].classList.toggle('done',save.cleared[s]===1);
  stBtn[i].classList.toggle('cur',s===cur&&open);
  stNum[i].textContent=String(i+1);
  stLab[i].textContent=save.cleared[s]?RATE_LABEL[save.rate[s]||1]:'';
  stLock[i].textContent=open?'':'🔒';
 }
 wCount.textContent='★ '+n+' / '+PER;
 wSub.textContent=THEMES[selWorld].sub+' · '+THEMES[selWorld].gim;
 if(anim){
  gridEl.classList.remove('anim');
  void gridEl.offsetWidth;
  gridEl.classList.add('anim');
 }
}
function changeWorld(d){
 const w=selWorld+d;
 if(w<0||w>=THEMES.length)return;
 selWorld=w;
 setTheme(w);
 sfx.tick();
 refreshSelect(true);
}
let swipeX=0,swipeOn=false;
screens.select.addEventListener('pointerdown',e=>{swipeX=e.clientX;swipeOn=true});
screens.select.addEventListener('pointerup',e=>{
 if(!swipeOn)return;
 swipeOn=false;
 const dx=e.clientX-swipeX;
 if(Math.abs(dx)>60){
  lastSwipe=performance.now();
  changeWorld(dx<0?1:-1);
 }
});
screens.select.addEventListener('pointercancel',()=>{swipeOn=false});

function setSw(b,v){b.classList.toggle('on',!!v)}
function bindSeg(id,key,after){
 const kids=Array.prototype.slice.call($(id).children);
 kids.forEach(b=>b.addEventListener('click',()=>{
  ensureAudio();sfx.click();
  save[key]=+b.dataset.v;
  writeSave();
  syncSeg(id,key);
  after();
 }));
}
function syncSeg(id,key){
 Array.prototype.forEach.call($(id).children,b=>b.classList.toggle('on',+b.dataset.v===save[key]));
}
function refreshSkins(){
 const rs=rateSum();
 Array.prototype.forEach.call($('segSkin').children,(b,i)=>{
  b.textContent=SKIN_NAMES[i]+(rs<SKIN_NEED[i]?' 🔒':'');
 });
 syncSeg('segSkin','skin');
}
function refreshSettings(){
 rSfx.value=save.sfxV;rBgm.value=save.bgmV;
 if(save.skin<0||save.skin>=SKIN_COL.length)save.skin=0;
 refreshSkins();
 setSw(tVib,save.vib);setSw(tFps,save.showFps);setSw(tArrows,save.arrows);
 setSw(tRot,DPRotate.on);syncSeg('segRes','res');syncSeg('segFps','fps');
 fpsEl.style.display=save.showFps?'block':'none';
 stageEl.classList.toggle('noarrows',!save.arrows);
}
function openSettings(from){
 settingsFrom=from;
 refreshSettings();
 show('settings');
}
function pad(n){return n<10?'0'+n:''+n}
function refreshSave(){
 const ok=$('stOk');
 ok.textContent=saveOk?'브라우저 저장소':'사용 불가';
 ok.classList.toggle('bad',!saveOk);
 $('stProg').textContent='클리어 '+clearedCount()+' / '+TOTAL;
 $('stStars').textContent='★ '+rateSum()+' / '+TOTAL*3;
 if(save.savedAt){
  const d=new Date(save.savedAt);
  $('stTime').textContent=(d.getMonth()+1)+'/'+d.getDate()+' '+pad(d.getHours())+':'+pad(d.getMinutes());
 }else $('stTime').textContent='기록 없음';
}
function encodeSave(){
 return'HS2:'+btoa(JSON.stringify(save));
}
function decodeSave(t){
 let s=t.trim();
 if(s.indexOf('HS2:')!==0)return false;
 try{
  const o=JSON.parse(atob(s.slice(4)));
  if(!o||!Array.isArray(o.cleared))return false;
  adoptSave(o);
  return true;
 }catch(e){return false}
}
function fallbackCopy(t){
 codeWrap.classList.add('on');
 codeBox.value=t;
 codeBox.select();
 let ok=false;
 try{ok=document.execCommand('copy')}catch(e){ok=false}
 return ok;
}
function copyText(t){
 if(navigator.clipboard&&navigator.clipboard.writeText){
  return navigator.clipboard.writeText(t).then(()=>true).catch(()=>fallbackCopy(t));
 }
 return Promise.resolve(fallbackCopy(t));
}
let resetArm=0,resetTimer=0;

function bind(id,fn){
 $(id).addEventListener('click',()=>{ensureAudio();sfx.click();fn()});
}
bind('bStart',()=>go(()=>{
 if(firstUncleared()===0&&!save.cleared[0])startStage(0);
 else toSelect();
}));
bind('bSettings',()=>openSettings('title'));
bind('bSaveMenu',()=>{refreshSave();show('save')});
bind('bSelBack',()=>go(toTitle));
bind('wPrev',()=>changeWorld(-1));
bind('wNext',()=>changeWorld(1));
bind('bSetBack',()=>{if(settingsFrom==='pause')show('pause');else toTitle()});
bind('bSaveBack',toTitle);
bind('bPause',pauseGame);
bind('bRetry',()=>{if(VS)respawn();else startStage(stageIdx,daily)});
bind('bResume',resumeGame);
bind('bPRetry',()=>startStage(stageIdx,daily));
bind('bPSettings',()=>openSettings('pause'));
bind('bPSelect',()=>go(toSelect));
bind('bNext',()=>go(()=>startStage(stageIdx+1)));
bind('bCSelect',()=>go(toSelect));
bind('tVib',()=>{save.vib^=1;writeSave();refreshSettings();vibrate(30)});
bind('tFps',()=>{save.showFps^=1;writeSave();refreshSettings()});
bind('tArrows',()=>{save.arrows^=1;writeSave();refreshSettings()});
bind('bFs',toggleFs);
bind('bSaveNow',()=>{
 writeSave();refreshSave();
 toast(saveOk?'저장했어요':'저장할 수 없어요');
});
bind('bCopy',()=>{
 copyText(encodeSave()).then(ok=>toast(ok?'백업 코드를 복사했어요':'코드를 길게 눌러 복사해 주세요'));
});
bind('bLoadToggle',()=>{
 codeWrap.classList.toggle('on');
 codeBox.value='';
});
bind('bApply',()=>{
 if(decodeSave(codeBox.value)){
  writeSave();refreshSave();refreshSettings();
  codeWrap.classList.remove('on');
  toast('불러왔어요');
 }else toast('코드가 올바르지 않아요');
});
bResetData.addEventListener('click',()=>{
 ensureAudio();sfx.click();
 if(!resetArm){
  resetArm=1;
  toast('한 번 더 누르면 진행이 초기화돼요');
  clearTimeout(resetTimer);
  resetTimer=setTimeout(()=>{resetArm=0},2500);
  return;
 }
 for(let i=0;i<TOTAL;i++){
  save.cleared[i]=0;save.best[i]=0;save.rate[i]=0;
  
 }
 save.dailyDay=0;save.streak=0;
 writeSave();
 resetArm=0;
 refreshSave();
 toast('초기화했어요');
});
rSfx.addEventListener('input',()=>{save.sfxV=+rSfx.value;applyAudioOpts()});
rSfx.addEventListener('change',()=>{writeSave();ensureAudio();sfx.click()});
rBgm.addEventListener('input',()=>{save.bgmV=+rBgm.value;applyAudioOpts()});
rBgm.addEventListener('change',()=>{writeSave();ensureAudio()});
Array.prototype.forEach.call($('segSkin').children,b=>b.addEventListener('click',()=>{
 ensureAudio();sfx.click();
 const v=+b.dataset.v,rs=rateSum();
 if(rs<SKIN_NEED[v]){toast('별점 '+SKIN_NEED[v]+'개가 필요해요 (현재 '+rs+')');return}
 save.skin=v;
 writeSave();
 syncSeg('segSkin','skin');
}));
const tRot=$('tRot');
tRot.parentNode.style.display=DPRotate.can?'':'none';
tRot.addEventListener('click',()=>{ensureAudio();sfx.click();DPRotate.toggle()});
DPRotate.onChange(v=>setSw(tRot,v));
bindSeg('segRes','res',layout);
bindSeg('segFps','fps',()=>{});
