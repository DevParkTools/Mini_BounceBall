'use strict';
const NP=420;
const pX=new Float32Array(NP),pY=new Float32Array(NP),pVX=new Float32Array(NP),pVY=new Float32Array(NP),pL=new Float32Array(NP),pS=new Float32Array(NP);
const pC=new Uint8Array(NP);
let pHead=0;
function burst(x,y,n,ci){
 for(let i=0;i<n;i++){
  const k=pHead;
  pHead=(pHead+1)%NP;
  const a=Math.random()*TAU,sp=1.5+Math.random()*5;
  pX[k]=x;pY[k]=y;pVX[k]=Math.cos(a)*sp;pVY[k]=Math.sin(a)*sp-2;pL[k]=0.6+Math.random()*0.5;pC[k]=ci;pS[k]=0.1+Math.random()*0.08;
 }
}
function confetti(n){
 for(let i=0;i<n;i++){
  const k=pHead;
  pHead=(pHead+1)%NP;
  pX[k]=camX+Math.random()*vcols;pY[k]=camY-1-Math.random()*4;pVX[k]=(Math.random()-0.5)*3;pVY[k]=Math.random()*3;
  pL[k]=2+Math.random()*1.6;pC[k]=5+Math.floor(Math.random()*5);pS[k]=0.14+Math.random()*0.12;
 }
}
const NR=16;
const rX=new Float32Array(NR),rY=new Float32Array(NR),rR=new Float32Array(NR),rV=new Float32Array(NR),rL=new Float32Array(NR);
let rHead=0;
function ring(x,y,r0,sp){
 const k=rHead;
 rHead=(rHead+1)%NR;
 rX[k]=x;rY[k]=y;rR[k]=r0;rV[k]=sp;rL[k]=1;
}
const NT=8;
const tX=new Float32Array(NT),tY=new Float32Array(NT),tL=new Float32Array(NT);
const tK=new Uint8Array(NT);
let tHead=0;
function floatText(x,y,k){
 const i=tHead;
 tHead=(tHead+1)%NT;
 tX[i]=x;tY[i]=y;tL[i]=1;tK[i]=k;
}
const NRP=8;
const rpX=new Float32Array(NRP),rpY=new Float32Array(NRP),rpL=new Float32Array(NRP);
let rpHead=0;
function updateFx(dt){
 for(let i=0;i<NP;i++){
  if(pL[i]<=0)continue;
  const conf=pC[i]>=5;
  pL[i]-=dt*(conf?0.5:1.6);
  pVY[i]+=(conf?5:18)*dt;
  if(conf){pVX[i]*=1-dt*0.8;pVY[i]*=1-dt*0.4}
  pX[i]+=pVX[i]*dt;pY[i]+=pVY[i]*dt;
 }
 for(let i=0;i<NR;i++){
  if(rL[i]<=0)continue;
  rL[i]-=dt*2.2;
  rR[i]+=rV[i]*dt;
 }
 for(let i=0;i<NT;i++){
  if(tL[i]<=0)continue;
  tL[i]-=dt*1.3;
  tY[i]-=dt*1.6;
 }
 for(let i=0;i<NRP;i++){
  if(rpL[i]>0)rpL[i]-=dt*2.6;
 }
 for(let i=0;i<nFeat;i++){
  if(featAnim[i]>0){featAnim[i]-=dt*3;if(featAnim[i]<0)featAnim[i]=0}
 }
 squash-=dt*7;
 if(squash<0)squash=0;
 shake-=dt*3;
 if(shake<0)shake=0;
 flashA-=dt*2.4;
 if(flashA<0)flashA=0;
 if(zoomT>0){
  zoomT-=dt;
  zoomK=1+0.015*Math.sin(Math.max(0,zoomT)/0.7*Math.PI);
 }else zoomK=1;
}

const TN=16;
const trX=new Float32Array(TN),trY=new Float32Array(TN);
let trHead=0,trCount=0;

const STX=new Float32Array(10),STY=new Float32Array(10);
for(let i=0;i<10;i++){
 const a=-Math.PI/2+i*Math.PI/5,r=(i&1)?0.42:1;
 STX[i]=Math.cos(a)*r;STY[i]=Math.sin(a)*r;
}
const SWX=new Float32Array(16),SWY=new Float32Array(16);
for(let i=0;i<16;i++){
 const a=i*TAU/16,r=(i&1)?0.72:1;
 SWX[i]=Math.cos(a)*r;SWY[i]=Math.sin(a)*r;
}
const NCL=9;
const clX=new Float32Array(NCL),clY=new Float32Array(NCL),clS=new Float32Array(NCL),clV=new Float32Array(NCL);
const NB=18;
const bbX=new Float32Array(NB),bbY=new Float32Array(NB),bbS=new Float32Array(NB),bbV=new Float32Array(NB);
(function(){
 const r=rng32(99);
 for(let i=0;i<NCL;i++){clX[i]=r();clY[i]=r();clS[i]=1+r()*1.5;clV[i]=0.4+r()*0.8}
 for(let i=0;i<NB;i++){bbX[i]=r();bbY[i]=r();bbS[i]=0.01+r()*0.03;bbV[i]=0.02+r()*0.05}
})();
