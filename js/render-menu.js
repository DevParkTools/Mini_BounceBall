'use strict';
function renderMenu(){
 if(menuDirty)rebuildMenuGrads();
 ctx.setTransform(1,0,0,1,0,0);
 ctx.globalAlpha=1;
 ctx.globalCompositeOperation='source-over';
 const m=Math.min(cw,ch);
 if(menuMode===0){
  ctx.fillStyle=skyGrad;
  ctx.fillRect(0,0,cw,ch);
  drawScene(ctx,cw>=ch?ART.bgL:ART.bgT,1);
  for(let i=0;i<NB;i++){
   ctx.globalAlpha=0.35+0.65*Math.abs(Math.sin(animT*1.3+i*2.1));
   ctx.fillStyle='#f3bf6e';
   const sz=m*0.006*(1+bbS[i]*40);
   ctx.fillRect(bbX[i]*cw,bbY[i]*ch*0.6,sz,sz);
  }
  ctx.globalAlpha=1;
  const land=cw>=ch;
  const bxm=land?cw*0.137:cw*0.5,swx=land?m*0.05:m*0.2,base=land?ch-cw*0.162-m*0.06:ch*0.84;
  const r0=m*0.06;
  for(let k=2;k>=0;k--){
   const t=animT-k*0.11;
   const x=bxm+Math.sin(t*0.9)*swx;
   const ph=Math.abs(Math.sin(t*3.4));
   const y=base-ph*m*0.3;
   const sq=ph<0.14?(0.14-ph)*5:0;
   const r=r0*(1-k*0.06);
   ctx.globalAlpha=1-k*0.32;
   ctx.setTransform(1,0,0,1,0,0);
   ctx.fillStyle='rgba(20,40,90,0.22)';
   ctx.beginPath();
   ctx.ellipse(x,base+r*1.05,r*(1.1-ph*0.5),r*0.28,0,0,TAU);
   ctx.fill();
   drawUnitBall(x,y-r*sq*0.2,r*(1+sq*0.22),r*(1-sq*0.22),ART.ballY,Math.cos(t*0.9));
  }
  ctx.globalAlpha=1;
 }else{
  ctx.fillStyle=selGrad;
  ctx.fillRect(0,0,cw,ch);
  drawScene(ctx,ART['bg'+themeIdx],0.6);
  ctx.fillStyle='rgba(255,255,255,0.14)';
  for(let i=0;i<NB;i++){
   const y=ch-((bbY[i]+animT*bbV[i])%1.15)*ch*1.1+ch*0.05;
   const x=bbX[i]*cw+Math.sin(animT*0.8+i)*m*0.02;
   const r=bbS[i]*m*2;
   ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
  }
 }
}
