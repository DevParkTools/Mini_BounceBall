'use strict';
function updateHud(pop){
 hudStars.textContent='★ '+(nStars-starsLeft)+' / '+nStars;
 if(pop){
  hudStars.classList.remove('pop');
  void hudStars.offsetWidth;
  hudStars.classList.add('pop');
 }
}
function showBanner(t){
 banner.textContent=t;
 banner.classList.remove('show');
 void banner.offsetWidth;
 banner.classList.add('show');
}
function toast(t){
 toastEl.textContent=t;
 toastEl.classList.remove('show');
 void toastEl.offsetWidth;
 toastEl.classList.add('show');
}
function die(){
 if(state!==PLAY)return;
 state=DEAD;deadT=0.7;deaths++;
 burst(bx,by,26,3);burst(bx,by,12,1);burst(bx,by,8,2);
 ring(bx,by,0.3,5);
 shake=1;flashA=0.55;flashC=1;
 sfx.die();
 vibrate(45);
}
function resetRun(){
 starGot.fill(0);
 starsLeft=nStars;
 prgFar=1;prgDir=1;
 for(let i=0;i<nStars;i++){const dd=syA[i]-startY;if(Math.abs(dd)>prgFar){prgFar=Math.abs(dd);prgDir=dd<0?-1:1}}
 bx=startX;by=startY;vx=0;vy=0;pbx=bx;pby=by;squash=0;

 acc=0;trCount=0;trailT=0;
 updateHud(false);
}
function respawn(){
 resetRun();
 ring(bx,by,0.2,4);
 burst(bx,by,10,2);
 state=PLAY;
}
function rateOf(){
 return deaths===0?3:(deaths<=3?2:1);
}
function win(){
 state=WIN;winT=1.1;acc=0;
 burst(bx,by,40,0);burst(bx,by,20,2);
 ring(bx,by,0.3,7);
 confetti(150);
 flashA=0.6;flashC=0;zoomT=0.7;shake=0.3;
 sfx.clear();
 vibrate([30,40,60]);
 if(VS){vsRoomDone();return}
 const rate=rateOf();
 save.cleared[stageIdx]=1;
 if(rate>save.rate[stageIdx])save.rate[stageIdx]=rate;
 if(save.best[stageIdx]===0||stageTime<save.best[stageIdx])save.best[stageIdx]=Math.round(stageTime*10)/10;
 const dk=dailyKey();
 if(daily&&save.dailyDay!==dk){
  save.streak=save.dailyDay===dk-1?save.streak+1:1;
  save.dailyDay=dk;
 }
 writeSave();
}
function dailyKey(){
 const d=new Date();
 return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5);
}
function dailyStage(){
 return 20+(Math.imul(dailyKey(),2654435761)>>>0)%10;
}
function showClear(){
 if(VS){vsNextRoom();return}
 state=CLEAR;
 const rate=rateOf();
 for(let i=0;i<3;i++){
  csEls[i].classList.remove('on');
  void csEls[i].offsetWidth;
  if(i<rate){
   csEls[i].classList.add('on');
   tone(660*Math.pow(2,i/6),0.16,'triangle',0.24,0,0.15+i*0.28);
  }
 }
 let info='기록 '+stageTime.toFixed(1)+'초 · 용암에 빠짐 '+deaths+'회\n최고 '+save.best[stageIdx].toFixed(1)+'초 · '+(saveOk?'저장됨':'저장 불가');
 if(daily)info+='\n🔥 오늘의 심부름 '+save.streak+'일 연속';
 clInfo.textContent=info;
 bNext.style.display=(!daily&&stageIdx+1<TOTAL)?'':'none';
 show('clear');
}
