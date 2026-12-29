'use strict';
function calcDpr(){
 const dev=window.devicePixelRatio||1;
 let r=save.res===0?1:(save.res===1?Math.max(2,Math.min(dev,2)):Math.min(3,Math.max(dev,2)));
 const px=cssW*cssH*r*r;
 if(px>8e6)r=Math.sqrt(8e6/(cssW*cssH));
 return Math.max(1,r);
}
function fitRoom(){
 const u=Math.min(cssW,cssH)/100*dpr;
 const hudPx=Math.round(14*u);
 let t=Math.floor(Math.min(cw/vcols,ch/vrows));
 let top=0,avail=ch;
 if((cw-vcols*t)*0.5<hudPx){
  top=hudPx;avail=ch-hudPx;
  t=Math.floor(Math.min(cw/vcols,avail/vrows));
 }
 ts=Math.max(6,t);
 rox=Math.floor((cw-vcols*ts)*0.5);
 roy=top+Math.floor((avail-vrows*ts)*0.5);
 fontStr='900 '+Math.round(ts*0.6)+'px sans-serif';
 bgDirty=true;
}
function menuDims(){
 const land=cssW>=cssH;
 cols=land?20:15;rows=land?15:20;vcols=cols;vrows=rows;
 fitRoom();
}

const ART={},TILE_ART=[],BALL_ART=[];
function loadArt(){
 for(const k in ART_SRC){
  const im=new Image();
  im.onload=()=>{bgDirty=true};
  im.src=ART_SRC[k];
  ART[k]=im;
 }
 for(let w=0;w<5;w++)TILE_ART.push([ART['tile'+w+'_0'],ART['tile'+w+'_1'],ART['tile'+w+'_2']]);
 for(let i=0;i<4;i++)BALL_ART.push(ART['ball'+i]);
}
function drawScene(g,im,alpha){
 if(!im.complete||!im.naturalWidth)return;
 const sz=Math.max(cw,ch);
 g.globalAlpha=alpha;
 g.drawImage(im,(cw-sz)*0.5,ch-sz,sz,sz);
 g.globalAlpha=1;
}
function drawUnitBall(x,y,sx,sy,img,look){
 ctx.setTransform(sx,0,0,sy,x,y);
 ctx.drawImage(img,-1.04,-1.04,2.08,2.08);
 ctx.fillStyle='#14224f';
 const lx=look*0.1;
 ctx.beginPath();ctx.arc(-0.3+lx,-0.1,0.17,0,TAU);ctx.moveTo(0.47+lx,-0.1);ctx.arc(0.3+lx,-0.1,0.17,0,TAU);ctx.fill();
 ctx.fillStyle='rgba(255,255,255,0.85)';
 ctx.beginPath();ctx.arc(-0.34+lx,-0.15,0.06,0,TAU);ctx.moveTo(0.32+lx,-0.15);ctx.arc(0.26+lx,-0.15,0.06,0,TAU);ctx.fill();
}
function easeBack(t){
 const u=t-1;
 return 1+2.7*u*u*u+1.7*u*u;
}

function rebuildBg(){
 bgDirty=false;
 if(bgCache.width!==cw)bgCache.width=cw;
 if(bgCache.height!==ch)bgCache.height=ch;
 const th=THEMES[themeIdx],g=bgCtx;
 g.setTransform(1,0,0,1,0,0);
 const lg=g.createLinearGradient(0,0,0,ch);
 lg.addColorStop(0,th.bgT);lg.addColorStop(1,th.bgB);
 g.fillStyle=lg;g.fillRect(0,0,cw,ch);
 const r=rng32(5+themeIdx);
 for(let i=0;i<90;i++){
  const x=r()*cw,y=r()*ch,s=ts*(0.03+r()*0.05);
  g.fillStyle='rgba(255,255,255,'+(0.08+r()*0.28).toFixed(2)+')';
  g.fillRect(x,y,s,s);
 }
 const rw=vcols*ts,rh=vrows*ts;
 g.fillStyle=th.room;g.fillRect(rox,roy,rw,rh);
 const cx=rox+rw*0.5,cy=roy+rh*0.5;
 const rg=g.createRadialGradient(cx,cy,0,cx,cy,Math.max(rw,rh)*0.7);
 rg.addColorStop(0,th.glow);rg.addColorStop(1,'rgba(0,0,0,0)');
 g.fillStyle=rg;g.fillRect(rox,roy,rw,rh);
 drawScene(g,ART['bg'+themeIdx],0.5);
 g.strokeStyle='rgba(255,255,255,0.04)';
 g.lineWidth=1;
 g.beginPath();
 for(let k=1;k<vcols;k++){g.moveTo(rox+k*ts,roy);g.lineTo(rox+k*ts,roy+rh)}
 for(let k=1;k<vrows;k++){g.moveTo(rox,roy+k*ts);g.lineTo(rox+rw,roy+k*ts)}
 g.stroke();
}
function rebuildMenuGrads(){
 menuDirty=false;
 skyGrad=ctx.createLinearGradient(0,0,0,ch);
 skyGrad.addColorStop(0,'#ffe3b0');skyGrad.addColorStop(0.55,'#ffe3b0');skyGrad.addColorStop(1,'#ffe3b0');
 const th=THEMES[themeIdx];
 selGrad=ctx.createLinearGradient(0,0,0,ch);
 selGrad.addColorStop(0,th.selT);selGrad.addColorStop(1,th.selB);
}
