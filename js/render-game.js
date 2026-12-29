'use strict';
const AMB=40;
function drawAmbient(fx){
 const m=Math.min(cw,ch),t=animT;
 ctx.setTransform(1,0,0,1,0,0);
 for(let i=0;i<AMB;i++){
  const a=(i*0.61803)%1,b=(i*0.41421+0.17)%1,c=(i*0.7321+0.31)%1;
  if(fx===0){
   const k=(t*(0.04+c*0.07)+b)%1;
   ctx.globalAlpha=(1-k)*0.5;
   ctx.fillStyle=c>0.5?'#ff9a4a':'#ff5a3a';
   const sz=m*(0.004+c*0.007);
   ctx.fillRect(a*cw+Math.sin(t*1.4+i)*m*0.025,ch-k*ch*1.05,sz,sz);
  }else if(fx===1){
   const k=(t*(0.025+c*0.035)+b)%1;
   ctx.globalAlpha=Math.sin(k*3.1416)*0.32;
   ctx.strokeStyle='#bfe0ff';
   ctx.lineWidth=Math.max(1,m*0.0025);
   ctx.beginPath();
   ctx.arc(a*cw+Math.sin(t*0.8+i)*m*0.02,ch-k*ch,m*(0.008+c*0.016),0,TAU);
   ctx.stroke();
  }else if(fx===2){
   const k=(t*(0.1+c*0.16)+a)%1;
   ctx.globalAlpha=0.16+c*0.12;
   ctx.fillStyle='#ffe2a0';
   ctx.fillRect(k*(cw+m*0.2)-m*0.1,b*ch,m*(0.05+c*0.07),Math.max(1,m*0.0028));
  }else if(fx===3){
   ctx.globalAlpha=Math.max(0,Math.sin(t*(1.1+c*1.6)+i*2.3))*0.65;
   ctx.fillStyle='#efe0ff';
   const sz=m*(0.004+c*0.006),x=a*cw,y=b*ch;
   ctx.fillRect(x-sz*0.5,y-sz*2,sz,sz*4);
   ctx.fillRect(x-sz*2,y-sz*0.5,sz*4,sz);
  }else{
   const k=(t*(0.03+c*0.04)+b)%1;
   ctx.globalAlpha=0.32;
   ctx.fillStyle=c>0.5?'#7dff9e':'#3fc46a';
   const x=a*cw+Math.sin(t*0.9+i*1.7)*m*0.05,y=k*ch*1.1-ch*0.05;
   ctx.beginPath();
   ctx.ellipse(x,y,m*(0.006+c*0.006),m*0.0035,t*0.8+i,0,TAU);
   ctx.fill();
  }
 }
 ctx.globalAlpha=1;
}
function renderGame(){
 const th=THEMES[themeIdx];
 if(bgDirty)rebuildBg();
 ctx.setTransform(1,0,0,1,0,0);
 ctx.globalAlpha=1;
 ctx.globalCompositeOperation='source-over';
 ctx.drawImage(bgCache,0,0);
 Look.back();
 drawAmbient(th.fx);
 let sxo=0,syo=0;
 if(shake>0.01){
  sxo=Math.round((Math.random()-0.5)*shake*ts*0.15);
  syo=Math.round((Math.random()-0.5)*shake*ts*0.15);
 }
 const S=ts*zoomK;
 const ccx=rox+vcols*ts*0.5,ccy=roy+vrows*ts*0.5;
 const oy0=roy-camY*ts;
 const ox0=rox-camX*ts;
 const OX=Math.round(ccx-(ccx-ox0)*zoomK)+sxo,OY=Math.round(ccy-(ccy-oy0)*zoomK)+syo;
 const alive=state===PLAY||state===WIN||state===INTRO||state===PAUSE||state===CLEAR;
 const intro=state===INTRO&&introT<INTRO_DUR;
 const kx=0.43/(cols-1),ky=0.22/(rows-1);
 ctx.setTransform(S,0,0,S,OX,OY);
 ctx.lineJoin='round';
 const tiles=TILE_ART[themeIdx];
 for(let k=0;k<nSolid;k++){
  const c=solidC[k],r=solidR[k],img=tiles[(c*7+r*13)%3];
  if(intro){
   const lt=(introT-((cols-1-c)*kx+(rows-1-r)*ky))/0.35;
   if(lt<=0)continue;
   const sc=lt>=1?1:easeBack(lt);
   const o=0.5-0.5*sc;
   ctx.drawImage(img,c+o,r+o,sc,sc);
  }else ctx.drawImage(img,c,r,1,1);
 }
 const fa=state===INTRO?Math.max(0,Math.min(1,(introT-0.6)/0.4)):1;
 ctx.globalAlpha=fa;
 const tsb=gameT+(state===PLAY?acc:0);
 const bph=Math.floor(tsb/BEATP),bpar=bph&1,bfrac=tsb/BEATP-bph;
 for(let k=0;k<nFeat;k++){
  const c=featC[k],r=featR[k];
  if(featT[k]===SPIKE){
   ctx.drawImage(ART.spike,c,r,1,1);
  }else if(featT[k]===JELLY){
   ctx.drawImage(ART.jelly,c,r,1,1);
  }else if(featT[k]===BSPIKE){
   const on=bpar===1,warn=bpar===0&&bfrac>0.65&&((Math.floor(animT*14)&1)===0);
   if(on||warn){
    ctx.globalAlpha=fa*(on?1:0.55);
    ctx.drawImage(ART.bspike,c,r,1,1);
    ctx.globalAlpha=fa;
   }else{
    ctx.fillStyle='rgba(255,77,94,0.5)';ctx.fillRect(c+0.1,r+0.9,0.8,0.1);
   }
  }else if(featT[k]>=BEATA){
   const g=featT[k]-BEATA;
   const on=bpar===g;
   const soon=(on&&bfrac>0.7)||(!on&&bfrac>0.7);
   const fl=soon&&((Math.floor(animT*14)&1)===0);
   if(on){
    ctx.globalAlpha=fa*(fl?0.5:1);
    ctx.drawImage(g===0?ART.beat0:ART.beat1,c,r,1,1);
    ctx.globalAlpha=fa;
   }else{
    ctx.globalAlpha=fa*(fl?0.75:0.3);
    ctx.strokeStyle=g===0?'#ffd84a':'#5fd0ff';ctx.lineWidth=0.08;
    ctx.strokeRect(c+0.06,r+0.06,0.88,0.88);
    ctx.globalAlpha=fa;
   }
  }else{
   const dy=featAnim[k]*0.16;
   ctx.drawImage(ART.spring,c,r+dy,1,1-dy);
  }
 }
 for(let i=0;i<nWind;i++){
  const x0=wnX0[i],y0=wnY0[i],ww=wnX1[i]-x0,hh=wnY1[i]-y0,dir=wnA[i]>0?1:-1;
  ctx.fillStyle='#bfe9ff';
  ctx.globalAlpha=fa*0.1;
  ctx.fillRect(x0,y0,ww,hh);
  ctx.globalAlpha=fa*0.55;
  for(let k=0;k<8;k++){
   const t=((animT*0.7*dir+k*0.125)%1+1)%1;
   const yy=y0+((k*0.618+i*0.31)%1)*hh;
   ctx.fillRect(x0+t*(ww-0.6),yy,0.6,0.05);
  }
 }
 ctx.globalAlpha=fa;
 if(nWarp>0){
  ctx.globalCompositeOperation='lighter';
  const pl=1.8+Math.sin(animT*4)*0.2;
  for(let i=0;i<nWarp;i++){
   ctx.globalAlpha=fa*0.85;
   ctx.drawImage(glowPurple,wAx[i]-pl*0.5,wAy[i]-pl*0.5,pl,pl);
   ctx.drawImage(glowSkins[3],wBx[i]-pl*0.5,wBy[i]-pl*0.5,pl,pl);
  }
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=fa;
  for(let i=0;i<nWarp;i++){
   const ca=Math.cos(animT*3)*S,sa=Math.sin(animT*3)*S;
   ctx.setTransform(ca,sa,-sa,ca,OX+wAx[i]*S,OY+wAy[i]*S);
   ctx.drawImage(ART.portalA,-0.55,-0.55,1.1,1.1);
   ctx.setTransform(ca,-sa,sa,ca,OX+wBx[i]*S,OY+wBy[i]*S);
   ctx.drawImage(ART.portalB,-0.55,-0.55,1.1,1.1);
  }
  ctx.setTransform(S,0,0,S,OX,OY);
 }
 const ts2=gameT+(state===PLAY?acc:0);
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<nStars;i++){
  if(starGot[i])continue;
  const gr=1.5+Math.sin(animT*4+i)*0.15;
  ctx.globalAlpha=fa*0.55;
  ctx.drawImage(glowGold,sxA[i]-gr*0.5,syA[i]+Math.sin(animT*3+i)*0.07-gr*0.5,gr,gr);
 }
 ctx.globalCompositeOperation='source-over';
 ctx.globalAlpha=fa;
 for(let i=0;i<nStars;i++){
  if(starGot[i])continue;
  const x=sxA[i];
  const y=syA[i]+Math.sin(animT*3+i)*0.07;
  const sz=0.76+Math.sin(animT*5+i*1.7)*0.04;
  const f=Math.floor((animT*2.2+i*0.9)*16/Math.PI)%16;
  ctx.drawImage(ART.stars,f*96,0,96,96,x-sz*0.5,y-sz*0.5,sz,sz);
 }
 for(let i=0;i<nSaw;i++){
  const x=swX[i]+Math.sin(ts2*swSp[i]+swPh[i])*swRg[i];
  const a=ts2*7,cs=Math.cos(a)*S*SAWR,sn=Math.sin(a)*S*SAWR;
  ctx.setTransform(cs,sn,-sn,cs,OX+x*S,OY+swY[i]*S);
  ctx.drawImage(ART.saw,-1.1,-1.1,2.2,2.2);
 }
 ctx.setTransform(S,0,0,S,OX,OY);
 ctx.globalAlpha=1;
 if(alive){
  const ia=(state===PLAY||state===WIN)?acc/DT:1;
  const ibx=pbx+(bx-pbx)*ia,iby=pby+(by-pby)*ia;
  const bsc=state===INTRO?(introT<0.55?0:Math.min(1,easeBack(Math.min(1,(introT-0.55)/0.4)))):1;
  if(bsc>0){
   let gy=-1;
   const gc=Math.floor(ibx);
   for(let r=Math.floor(iby)+1;r<rows;r++){
    if(grid[r*cols+gc]===SOLID){gy=r;break}
   }
   if(gy>=0){
    const dist=gy-iby;
    if(dist<6){
     ctx.fillStyle='rgba(0,0,0,'+(0.35*(1-dist/6)).toFixed(2)+')';
     ctx.beginPath();
     ctx.ellipse(ibx,gy+0.03,BR*(1.1-dist*0.08),BR*0.22,0,0,TAU);
     ctx.fill();
    }
   }
  }
  if(VS)drawGhost(OX,OY,S);
  ctx.globalCompositeOperation='lighter';
  if(bsc>0&&state!==DEAD)Look.trail(ibx,iby);
  for(let k=1;k<trCount;k++){
   const idx=(trHead-1-k+TN*2)%TN;
   const f=k/TN;
   ctx.globalAlpha=(1-f)*0.55;
   const gr=BR*3.2*(1-f*0.6);
   ctx.drawImage(glowSkins[save.skin],trX[idx]-gr*0.5,trY[idx]-gr*0.5,gr,gr);
  }
  if(bsc>0&&state!==DEAD){
   ctx.globalAlpha=0.6;
   const gr=BR*5;
   ctx.drawImage(glowSkins[save.skin],ibx-gr*0.5,iby-gr*0.5,gr,gr);
  }
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=1;
  if(bsc>0&&state!==DEAD){
   const vs=Math.min(1,Math.abs(vy)/16)*0.16;
   const sy=(1-squash*0.22+vs)*bsc,sx=(1+squash*0.22-vs*0.6)*bsc;
   drawUnitBall(OX+ibx*S,OY+iby*S,S*BR*sx,S*BR*sy,BALL_ART[save.skin],vx/MAXV);
   ctx.setTransform(S,0,0,S,OX,OY);
  }
 }
 for(let pass=0;pass<2;pass++){
  ctx.globalCompositeOperation=pass===0?'source-over':'lighter';
  for(let i=0;i<NP;i++){
   const l=pL[i];
   if(l<=0)continue;
   const conf=pC[i]>=5;
   if(pass===0?!(conf||pC[i]===3||pC[i]===4):(conf||pC[i]===3||pC[i]===4))continue;
   ctx.globalAlpha=l>1?1:l;
   ctx.fillStyle=PCOL[pC[i]];
   const s=pS[i];
   ctx.fillRect(pX[i]-s*0.5,pY[i]-s*0.5,s,s);
  }
 }
 ctx.globalCompositeOperation='source-over';
 ctx.strokeStyle='#ffffff';
 for(let i=0;i<NR;i++){
  const l=rL[i];
  if(l<=0)continue;
  ctx.globalAlpha=l*0.8;
  ctx.lineWidth=0.04+0.08*l;
  ctx.beginPath();ctx.arc(rX[i],rY[i],rR[i],0,TAU);ctx.stroke();
 }
 ctx.globalAlpha=1;
 ctx.setTransform(1,0,0,1,0,0);
 ctx.font=fontStr;
 ctx.textAlign='center';
 ctx.lineWidth=Math.max(2,ts*0.12);
 ctx.strokeStyle='#14224f';
 ctx.fillStyle='#ffd84a';
 for(let i=0;i<NT;i++){
  const l=tL[i];
  if(l<=0)continue;
  ctx.globalAlpha=l>1?1:l;
  const x=OX+tX[i]*S,y=OY+tY[i]*S;
  ctx.strokeText(TXTS[tK[i]],x,y);
  ctx.fillText(TXTS[tK[i]],x,y);
 }
 ctx.globalAlpha=1;
 if(flashA>0.01){
  ctx.globalAlpha=Math.min(1,flashA)*0.35;
  ctx.fillStyle=flashC===0?'#ffffff':'#ff3d4d';
  ctx.fillRect(0,0,cw,ch);
  ctx.globalAlpha=1;
 }
 Look.post(OX+bx*S,OY+by*S);
 ctx.fillStyle=vigGrad;
 ctx.fillRect(0,0,cw,ch);
 if(rows>vrows&&prgFar>3){
  let pg=((by-startY)*prgDir)/prgFar;
  pg=pg<0?0:(pg>1?1:pg);
  const bw=Math.max(4,ts*0.2),bh=vrows*ts*0.5,bxp=rox+vcols*ts-bw*2.2,byp=roy+(vrows*ts-bh)*0.5;
  ctx.globalAlpha=0.35;
  ctx.fillStyle='#0b1230';
  ctx.fillRect(bxp,byp,bw,bh);
  ctx.globalAlpha=0.9;
  ctx.fillStyle='#ffd84a';
  const fh=bh*pg;
  if(prgDir<0)ctx.fillRect(bxp,byp+bh-fh,bw,fh);
  else ctx.fillRect(bxp,byp,bw,fh);
  ctx.beginPath();
  ctx.arc(bxp+bw*0.5,prgDir<0?byp+bh-fh:byp+fh,bw*0.9,0,TAU);
  ctx.fillStyle='#ffffff';
  ctx.fill();
  ctx.globalAlpha=1;
 }
 ctx.strokeStyle='#ffffff';
 for(let i=0;i<NRP;i++){
  const l=rpL[i];
  if(l<=0)continue;
  ctx.globalAlpha=l*0.7;
  ctx.lineWidth=Math.max(2,ts*0.1);
  ctx.beginPath();ctx.arc(rpX[i],rpY[i],ts*(0.4+(1-l)*1.6),0,TAU);ctx.stroke();
 }
 ctx.globalAlpha=1;
}
function render(){
 if(state===MENU)renderMenu();
 else renderGame();
}
