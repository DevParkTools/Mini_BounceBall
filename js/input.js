'use strict';
const ptIds=new Int32Array(8).fill(-1),ptSide=new Int8Array(8),ptX=new Float32Array(8);
let keyL=false,keyR=false;
function recomputeDir(){
 let l=keyL,r=keyR;
 for(let i=0;i<8;i++){
  if(ptIds[i]>=0){if(ptSide[i]<0)l=true;else if(ptSide[i]>0)r=true}
 }
 inputDir=(r?1:0)-(l?1:0);
 arL.classList.toggle('on',l);
 arR.classList.toggle('on',r);
}
function clearInput(){
 ptIds.fill(-1);keyL=false;keyR=false;
 recomputeDir();
}
function sideOf(e){
 return e.clientX<cssW*0.5?-1:1;
}
function slideSide(e,slot){
 const d=e.clientX-ptX[slot],lim=Math.max(8,Math.min(cssW,cssH)*0.022),far=lim*2.4;
 let s=ptSide[slot];
 if(d>lim)s=1;
 else if(d<-lim)s=-1;
 if(d>far)ptX[slot]=e.clientX-far;
 else if(d<-far)ptX[slot]=e.clientX+far;
 return s;
}
function slotOf(id){
 for(let i=0;i<8;i++)if(ptIds[i]===id)return i;
 return-1;
}
ctrl.addEventListener('pointerdown',e=>{
 ensureAudio();
 const slot=slotOf(-1);
 if(slot<0)return;
 ptIds[slot]=e.pointerId;ptX[slot]=e.clientX;ptSide[slot]=save.move?0:sideOf(e);
 try{ctrl.setPointerCapture(e.pointerId)}catch(err){}
 recomputeDir();
 const k=rpHead;
 rpHead=(rpHead+1)%NRP;
 rpX[k]=e.clientX*dpr;rpY[k]=e.clientY*dpr;rpL[k]=1;
 vibrate(6);
 e.preventDefault();
});
ctrl.addEventListener('pointermove',e=>{
 const slot=slotOf(e.pointerId);
 if(slot<0)return;
 const s=save.move?slideSide(e,slot):sideOf(e);
 if(s!==ptSide[slot]){ptSide[slot]=s;recomputeDir();vibrate(4)}
});
function releasePointer(e){
 const slot=slotOf(e.pointerId);
 if(slot<0)return;
 ptIds[slot]=-1;
 recomputeDir();
}
ctrl.addEventListener('pointerup',releasePointer);
ctrl.addEventListener('pointercancel',releasePointer);
ctrl.addEventListener('lostpointercapture',releasePointer);
document.addEventListener('touchmove',e=>{
 if(!e.target.closest||!e.target.closest('.scroll'))e.preventDefault();
},{passive:false});
window.addEventListener('keydown',e=>{
 if(e.repeat)return;
 const k=e.key;
 if(k==='ArrowLeft'||k==='a'||k==='A'){keyL=true;recomputeDir()}
 else if(k==='ArrowRight'||k==='d'||k==='D'){keyR=true;recomputeDir()}
 else if(k==='r'||k==='R'){if(stageEl.classList.contains('game')&&(state===PLAY||state===DEAD))startStage(stageIdx,daily)}
 else if(k==='p'||k==='P'||k==='Escape'){
  if(state===PLAY||state===DEAD)pauseGame();
  else if(state===PAUSE&&screens.pause.classList.contains('on'))resumeGame();
 }
});
window.addEventListener('keyup',e=>{
 const k=e.key;
 if(k==='ArrowLeft'||k==='a'||k==='A'){keyL=false;recomputeDir()}
 else if(k==='ArrowRight'||k==='d'||k==='D'){keyR=false;recomputeDir()}
});

let wl=null;
function wake(on){
 if(!navigator.wakeLock)return;
 if(on){
  navigator.wakeLock.request('screen').then(l=>{wl=l}).catch(()=>{});
 }else if(wl){
  wl.release().catch(()=>{});
  wl=null;
 }
}
