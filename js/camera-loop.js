'use strict';
function camTx(){
 const m=cols-vcols;
 if(m<=0)return 0;
 const t=bx+vx*0.22-vcols*0.5;
 return t<0?0:(t>m?m:t);
}
function camTy(){
 const m=rows-vrows;
 if(m<=0)return 0;
 const la=vy>0?Math.min(vrows*0.34,vy*0.3):vy*0.1;
 const t=by+la+vrows*0.06-vrows*0.5;
 return t<0?0:(t>m?m:t);
}
function updateCam(dt){
 const mx=cols-vcols,my=rows-vrows;
 if(mx<=0&&my<=0){camX=0;camY=0;return}
 if(state===INTRO){
  const k=Math.min(1,introT/INTRO_DUR),e=1-(1-k)*(1-k)*(1-k);
  const tx=camTx(),ty=camTy();
  const x0=tx<mx*0.5?mx:0,y0=ty<my*0.5?my:0;
  camX=x0+(tx-x0)*e;
  camY=y0+(ty-y0)*e;
  return;
 }
 if(state===PAUSE)return;
 camX+=(camTx()-camX)*Math.min(1,dt*7);
 camY+=(camTy()-camY)*Math.min(1,dt*6);
}
function simulate(dt){
 animT+=dt;
 if(state===PLAY){
  acc+=dt;
  while(acc>=DT){
   pbx=bx;pby=by;
   step(DT);gameT+=DT;stageTime+=DT;acc-=DT;
   if(warpFlag){warpFlag=false;pbx=bx;pby=by;trCount=0}
   if(state!==PLAY)break;
  }
 }else if(state===DEAD){
  deadT-=dt;
  if(deadT<=0)respawn();
 }else if(state===WIN){
  acc+=dt;
  while(acc>=DT){pbx=bx;pby=by;step(DT);acc-=DT}
  winT-=dt;
  if(winT<=0)showClear();
 }else if(state===INTRO){
  if(!vsHold)introT+=dt;
  if(introT>=INTRO_DUR){
   state=PLAY;acc=0;
   sfx.go();showBanner('GO!');
  }
 }
 updateCam(dt);
 if(state!==PAUSE)updateFx(dt);
 if(state===PLAY||state===WIN){
  trailT+=dt;
  if(trailT>=0.025){
   trailT=0;
   trX[trHead]=bx;trY[trHead]=by;
   trHead=(trHead+1)%TN;
   if(trCount<TN)trCount++;
  }
 }
}
function frame(ms){
 requestAnimationFrame(frame);
 const now=ms*0.001;
 let dt=now-last;
 last=now;
 if(dt>0.1)dt=0.1;
 if(dt<0)dt=0;
 simulate(dt);
 const mf=FPS_INT[save.fps];
 if(mf>0&&now-lastDraw<mf-0.003)return;
 lastDraw=now;
 render();
 if(save.showFps){
  fpsN++;
  if(now-fpsT>=0.5){
   fpsEl.textContent=Math.round(fpsN/(now-fpsT))+' FPS · '+cw+'x'+ch;
   fpsN=0;fpsT=now;
  }
 }
}
