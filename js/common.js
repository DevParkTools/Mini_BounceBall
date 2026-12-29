'use strict';
function layout(){
 const vw=window.innerWidth,vh=window.innerHeight;
 cssW=vw;cssH=vh;
 stageEl.style.width=cssW+'px';
 stageEl.style.height=cssH+'px';
 stageEl.style.setProperty('--u',(Math.min(cssW,cssH)/100)+'px');
 const land=cssW>=cssH;
 stageEl.classList.toggle('land',land);
 stageEl.classList.toggle('port',!land);
 dpr=calcDpr();
 cw=Math.floor(cssW*dpr);ch=Math.floor(cssH*dpr);
 if(cv.width!==cw)cv.width=cw;
 if(cv.height!==ch)cv.height=ch;
 const m=Math.min(cw,ch);
 vigGrad=ctx.createRadialGradient(cw*0.5,ch*0.5,m*0.35,cw*0.5,ch*0.5,Math.hypot(cw,ch)*0.55);
 vigGrad.addColorStop(0,'rgba(0,0,0,0)');
 vigGrad.addColorStop(1,'rgba(0,0,0,0.42)');
 menuDirty=true;
 if(state===MENU)menuDims();
 else fitRoom();
}
