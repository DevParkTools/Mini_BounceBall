'use strict';
const $=id=>document.getElementById(id);
const stageEl=$('stage'),cv=$('cv'),ctx=cv.getContext('2d',{alpha:false,desynchronized:true}),ctrl=$('ctrl');
const wSub=$('wSub');
const arL=$('arL'),arR=$('arR'),hint=$('hint'),banner=$('banner'),fpsEl=$('fps'),toastEl=$('toast'),fadeEl=$('fade');
const hudStage=$('hudStage'),hudStars=$('hudStars');
const screens={title:$('sTitle'),select:$('sSelect'),settings:$('sSettings'),save:$('sSave'),pause:$('sPause'),clear:$('sClear')};
const gridEl=$('grid'),wName=$('wName'),wCount=$('wCount');
const saveInfo=$('saveInfo');
const clInfo=$('clInfo'),bNext=$('bNext'),csEls=[$('cs0'),$('cs1'),$('cs2')];
const rSfx=$('rSfx'),rBgm=$('rBgm'),tVib=$('tVib'),tFps=$('tFps'),tArrows=$('tArrows');
const codeWrap=$('codeWrap'),codeBox=$('codeBox'),bResetData=$('bResetData');
const bgCache=document.createElement('canvas'),bgCtx=bgCache.getContext('2d');

const save={cleared:[],best:[],rate:[],sfxV:80,bgmV:60,vib:1,rot:0,res:2,fps:0,showFps:0,arrows:1,savedAt:0,skin:0,ghost:1,dailyDay:0,streak:0,seen:0};
for(let i=0;i<TOTAL;i++){save.cleared.push(0);save.best.push(0);save.rate.push(0)}
const NUMKEYS=['sfxV','bgmV','vib','rot','res','fps','showFps','arrows','savedAt','skin','ghost','dailyDay','streak','seen'];
let saveOk=true;
function adoptSave(o){
 ['cleared','best','rate'].forEach(k=>{if(Array.isArray(o[k])&&o[k].length<=TOTAL){for(let i=0;i<o[k].length;i++){const v=+o[k][i];save[k][i]=v>0?(k==='best'?v:Math.min(v,k==='rate'?3:1)):0}}});
 NUMKEYS.forEach(k=>{if(typeof o[k]==='number')save[k]=o[k]});
}
function loadSave(){
 try{
  localStorage.setItem('_hs_t','1');
  localStorage.removeItem('_hs_t');
 }catch(e){saveOk=false}
 let o=null;
 try{o=JSON.parse(localStorage.getItem(SAVE_KEY))}catch(e){o=null}
 if(o)adoptSave(o);
}
function writeSave(){
 if(!saveOk)return;
 save.savedAt=Date.now();
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch(e){saveOk=false}
}
function clearedCount(){
 let n=0;
 for(let i=0;i<TOTAL;i++)if(save.cleared[i])n++;
 return n;
}
function rateSum(){
 let n=0;
 for(let i=0;i<TOTAL;i++)n+=save.rate[i];
 return n;
}
function saveText(){
 if(!saveOk)return'저장소를 사용할 수 없어요';
 const n=clearedCount();
 return n>0?'자동 저장됨 · 클리어 '+n+' / '+TOTAL:'진행 상황은 자동으로 저장돼요';
}
