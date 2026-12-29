'use strict';
let layoutQueued=false;
function queueLayout(){
 if(layoutQueued)return;
 layoutQueued=true;
 requestAnimationFrame(()=>{layoutQueued=false;layout()});
}
window.addEventListener('resize',queueLayout);
window.addEventListener('orientationchange',()=>setTimeout(queueLayout,150));
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  if(!VS&&(state===PLAY||state===DEAD||state===INTRO))pauseGame();
  if(ac)ac.suspend();
 }else{
  if(ac)ac.resume();
  if(stageEl.classList.contains('game'))wake(true);
 }
});
window.addEventListener('blur',()=>{if(!VS&&(state===PLAY||state===DEAD||state===INTRO))pauseGame()});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('pointerdown',ensureAudio,{passive:true});
