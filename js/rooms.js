'use strict';
function rng32(seed){
 let a=seed>>>0;
 return function(){
  a=(a+0x6D2B79F5)>>>0;
  let t=a;
  t=Math.imul(t^(t>>>15),t|1);
  t^=t+Math.imul(t^(t>>>7),t|61);
  return((t^(t>>>14))>>>0)/4294967296;
 };
}

let prgFar=1,prgDir=1,grid=null,cols=20,rows=15,nStars=0,sxA=null,syA=null,starGot=null;
let nSaw=0,swX=null,swY=null,swRg=null,swSp=null,swPh=null;
let nSolid=0,solidC=null,solidR=null,nFeat=0,featC=null,featR=null,featT=null,featIdx=null,featAnim=null;
let startX=2.5,startY=13;
let nWind=0,wnX0=null,wnY0=null,wnX1=null,wnY1=null,wnA=null;
let nWarp=0,wAx=null,wAy=null,wBx=null,wBy=null,warpFlag=false;
let vcols=20,vrows=15,camY=0,camX=0,nJelly=0,nBlink=0,nBeat=0;

function finishRoom(sx,sy,ws,wy,wr,wsp,wph,wl,wpA,wpB){
 nWind=wl.length/5;
 wnX0=new Float32Array(nWind);wnY0=new Float32Array(nWind);wnX1=new Float32Array(nWind);wnY1=new Float32Array(nWind);wnA=new Float32Array(nWind);
 for(let i=0;i<nWind;i++){wnX0[i]=wl[i*5];wnY0[i]=wl[i*5+1];wnX1[i]=wl[i*5+2];wnY1[i]=wl[i*5+3];wnA[i]=wl[i*5+4]}
 nWarp=wpA.length/2;
 wAx=Float32Array.from(wpA.filter((v,i)=>i%2===0));wAy=Float32Array.from(wpA.filter((v,i)=>i%2===1));
 wBx=Float32Array.from(wpB.filter((v,i)=>i%2===0));wBy=Float32Array.from(wpB.filter((v,i)=>i%2===1));
 nStars=sx.length;
 sxA=Float32Array.from(sx);syA=Float32Array.from(sy);
 starGot=new Uint8Array(nStars);
 nSaw=ws.length;
 swX=Float32Array.from(ws);swY=Float32Array.from(wy);swRg=Float32Array.from(wr);swSp=Float32Array.from(wsp);swPh=Float32Array.from(wph);
 const total=cols*rows;
 solidC=new Uint8Array(total);solidR=new Uint8Array(total);
 featC=new Uint8Array(total);featR=new Uint8Array(total);featT=new Uint8Array(total);
 featIdx=new Int16Array(total).fill(-1);
 nSolid=0;nFeat=0;
 for(let r=0;r<rows;r++){
  for(let k=0;k<cols;k++){
   const g=grid[r*cols+k];
   if(g===SOLID){solidC[nSolid]=k;solidR[nSolid]=r;nSolid++}
   else if(g!==0){featC[nFeat]=k;featR[nFeat]=r;featT[nFeat]=g;featIdx[r*cols+k]=nFeat;nFeat++}
  }
 }
 featAnim=new Float32Array(nFeat);
 nJelly=0;nBlink=0;nBeat=0;
 for(let k=0;k<nFeat;k++){
  if(featT[k]===JELLY)nJelly++;
  else if(featT[k]===BSPIKE)nBlink++;
  else if(featT[k]>=BEATA)nBeat++;
 }
}

function gp(s,k){
 const wd=Math.floor(s/PER),ls=s%PER;
 if(wd===k)return ls<2?0:Math.min(1,0.55+ls*0.05);
 if(wd>k)return ls>=3?0.3:0;
 return 0;
}
const MODES=['X','U','D','Y','H'];
function modeOf(s){
 return s<2?'H':MODES[(s-2)%5];
}
function roomDims(land,s){
 const vc=land?20:15,vr=land?15:20;
 const mode=modeOf(s);
 const sc=Math.min(s,50);
 if(mode==='H'){
  if(s===0)return[vc,vr];
  return[land?Math.min(90,24+Math.round(s*1.3)):Math.min(64,18+Math.round(s*0.9)),vr];
 }
 if(mode==='U'||mode==='D')return[vc,vr+14+Math.round(sc*0.7)];
 const hh=vr+6+Math.round(sc*0.3);
 const n=Math.floor((hh-5)/1.8);
 return[Math.min(90,Math.max(vc,6+n*5)),hh];
}
function buildV(s,att,W,H,mode){
 const rnd=rng32(9000+s*7919+att*104729+W*131+H*17);
 const d=Math.min(1,s/14.5);
 const lv=Math.min(7,s/6);
 cols=W;rows=H;
 grid=new Uint8Array(cols*rows);
 for(let k=0;k<W;k++)grid[k]=SOLID;
 for(let r=0;r<H;r++){grid[r*W]=SOLID;grid[r*W+W-1]=SOLID}
 const up=mode==='U'||mode==='X',zig=mode==='U'||mode==='D';
 const mir=rnd()<0.5;
 const mx=(x,w)=>mir?W-x-w:x;
 const ps=[];
 let px0,pw,pr,dir=1;
 if(up){
  for(let r=H-2;r<H;r++)for(let k=1;k<W-1;k++)grid[r*W+k]=SOLID;
  px0=2;pw=3;pr=H-2;
 }else{
  ps.push({x:1,w:5,r:4,first:1});
  px0=1;pw=5;pr=4;
 }
 let guard=0;
 while(guard++<200){
  let dy=0,spr=0;
  const q=rnd();
  if(up){
   dy=q<0.2?1:2;
   if(s>=8&&pw>=4&&ps.length>0&&rnd()<0.15){dy=5;spr=1}
  }else dy=q<0.2?2:(q<0.7?3:4);
  let placed=false,nx0=0,nr=0,nw=3;
  const dys=spr?[dy]:(up?[dy,2,1]:[dy,3,2,4]);
  for(let di=0;di<dys.length&&!placed;di++){
   nr=up?pr-dys[di]:pr+dys[di];
   if(up?nr<5:nr>H-4)continue;
   for(let tr=0;tr<16&&!placed;tr++){
    nw=3+Math.floor(rnd()*(d>0.5?2:3));
    if(zig){if(tr>0)dir=-dir}else dir=1;
    const room=dir>0?W-1-(px0+pw)-nw:px0-1-nw;
    if(room<0)continue;
    const gap=Math.floor(rnd()*(Math.min(room,d>0.5?4:3)+1));
    nx0=dir>0?px0+pw+gap:px0-gap-nw;
    let bad=false;
    for(let k=0;k<ps.length;k++){
     const o=ps[k];
     if(o.x<nx0+nw&&nx0<o.x+o.w&&Math.abs(o.r-nr)<4){bad=true;break}
    }
    if(!bad)placed=true;
   }
  }
  if(!placed)break;
  if(spr&&ps.length>0)ps[ps.length-1].spring=dir>0?1:-1;
  ps.push({x:nx0,w:nw,r:nr});
  px0=nx0;pw=nw;pr=nr;
  if(!zig&&nx0+nw>=W-3)break;
 }
 const sx=[],sy=[],ws=[],wy=[],wr=[],wsp=[],wph=[],wl=[],okW=[];
 for(let i=0;i<ps.length;i++){
  const p=ps[i],w=p.w,r=p.r,x0=mx(p.x,w),first=!!p.first;
  const spring=p.spring?(mir?-p.spring:p.spring):0;
  const beat=!first&&!spring&&rnd()<0.4*gp(s,4);
  const g=rnd()<0.5?BEATA:BEATB;
  for(let k=0;k<w;k++){
   grid[r*W+x0+k]=beat?g:SOLID;
  }
  const cx=x0+w/2;
  let sawed=false,spiked=false;
  if(spring)grid[(r-1)*W+(spring>0?x0+w-2:x0+1)]=SPRT;
  if(!first&&!beat&&!spring&&w>=4){
   if(lv>=0.6&&rnd()<0.25+0.08*lv){
    ws.push(cx);wy.push(r-0.5);wr.push(Math.min(0.8+0.2*lv,w/2-0.7));wsp.push(2+0.4*lv);wph.push(rnd()*TAU);
    sawed=true;
   }else if(rnd()<0.25+d*0.5){
    const idx=1+Math.floor(rnd()*(w-2));
    grid[(r-1)*W+x0+idx]=rnd()<0.8*gp(s,0)?BSPIKE:SPIKE;
    spiked=true;
   }
  }
  okW.push(!first&&!beat&&!spring&&w>=3);
  if(!first&&!beat&&!spring&&w>=4&&rnd()<0.7*gp(s,2))wl.push(x0+0.5,r-7,x0+w-0.5,r,(rnd()<0.5?-1:1)*(22+4*Math.min(lv,3)));
  if(!first){
   sx.push(cx);sy.push(r-1.6);
   if(s>=2&&w>=4&&!sawed&&rnd()<0.4){sx.push(cx);sy.push(r-2.4)}
  }
  let roof=false;
  for(let k=0;k<ps.length;k++){const o=ps[k];if(k!==i&&o.x<p.x+w&&p.x<o.x+o.w&&o.r<r&&r-o.r<10)roof=true}
  if(!first&&!beat&&!sawed&&!spiked&&!spring&&!roof&&w>=3&&r>=8&&rnd()<0.5*gp(s,1)){
   const jx=x0+Math.floor(w/2);
   grid[r*W+jx]=JELLY;
   sx.push(jx+0.5);sy.push(r-4.3);
  }
 }
 if(up){startX=mx(2,3)+1.5;startY=H-3}
 else{startX=mx(ps[0].x,ps[0].w)+ps[0].w/2;startY=ps[0].r-1}
 const wpA=[],wpB=[];
 if(rnd()<Math.min(0.95,0.9*gp(s,3))){
  const cand=[];
  for(let i=1;i<ps.length;i++)if(okW[i])cand.push(i);
  if(cand.length>=4){
   const ai=Math.floor(rnd()*(cand.length-2));
   const bi=Math.min(cand.length-1,ai+2+Math.floor(rnd()*3));
   const a=ps[cand[ai]],b=ps[cand[bi]];
   wpA.push(mx(a.x,a.w)+a.w*0.5,a.r-2.2);
   wpB.push(mx(b.x,b.w)+b.w*0.5,b.r-2.2);
  }
 }
 finishRoom(sx,sy,ws,wy,wr,wsp,wph,wl,wpA,wpB);
}

function buildRoom(s,att,W,H){
 const mode=modeOf(s);
 if(mode!=='H'){buildV(s,att,W,H,mode);return}
 const rnd=rng32(7000+s*7919+att*104729+W*131);
 const d=Math.min(1,s/14.5);
 const world=Math.floor(s/PER);
 cols=W;rows=H;
 grid=new Uint8Array(cols*rows);
 const floorRow=H-2;
 const inner=W-2;
 const maxPits=2+Math.floor(W/10);
 const lv=Math.min(7,s/6);
 const hmaxBase=Math.min(6,3+Math.ceil(s/3));
 const hmaxSpring=Math.min(H-9,8);
 const rx=[],rw=[],rh=[],rt=[];
 let c=1,h=0,pits=0;
 while(c<=W-2){
  const remain=W-1-c;
  const first=rx.length===0;
  const prev=rx.length-1;
  if(!first&&rt[prev]!==1&&pits<maxPits&&s>=1&&rnd()<0.45+d*0.4){
   const pwid=2+Math.floor(rnd()*(1+Math.floor(d*4+Math.min(1,Math.max(0,s-30)/40))));
   if(remain>=pwid+3){
    rx.push(c);rw.push(pwid);rh.push(0);rt.push(1);
    c+=pwid;pits++;
    continue;
   }
  }
  if(!first&&rt[prev]!==1&&s>=3&&pits+3<=maxPits&&remain>=12&&rnd()<0.14){
   const n=2+Math.floor(rnd()*2);
   for(let q=0;q<n;q++){
    const pw=2+Math.floor(rnd()*(1+Math.floor(d*2)));
    const pill=1+Math.floor(rnd()*2);
    if(c+pw+pill+3>W-1)break;
    rx.push(c);rw.push(pw);rh.push(0);rt.push(1);c+=pw;pits++;
    rx.push(c);rw.push(pill);rh.push(h);rt.push(0);c+=pill;
   }
   continue;
  }
  let w=first?4:(rnd()<0.2?2:3+Math.floor(rnd()*(inner>14?(d>0.4?6:4):3)));
  if(remain-w<3)w=remain;
  let nh=h;
  if(!first){
   const q=rnd();
   let dh=q<0.3?0:q<0.55?1:q<0.7?2:q<0.88?-1:-2;
   if(rt[prev]===1&&dh>1)dh=1;
   if(s>=10&&rt[prev]===0&&rw[prev]>=3&&h+4<=hmaxSpring&&rnd()<0.25){
    dh=(h+5<=hmaxSpring&&rnd()<0.4)?5:4;
    rt[prev]=2;
   }
   nh=h+dh;
   if(nh<0)nh=0;
   const lim=dh>=4?hmaxSpring:hmaxBase;
   if(nh>lim)nh=lim;
  }
  rx.push(c);rw.push(w);rh.push(nh);rt.push(0);
  h=nh;c+=w;
 }
 for(let k=0;k<W;k++)grid[k]=SOLID;
 for(let r=0;r<H;r++){grid[r*W]=SOLID;grid[r*W+W-1]=SOLID}
 for(let i=0;i<rx.length;i++){
  if(rt[i]===1)continue;
  for(let k=0;k<rw[i];k++){
   for(let r=floorRow-rh[i];r<H;r++)grid[r*W+rx[i]+k]=SOLID;
  }
 }
 const sx=[],sy=[],ws=[],wy=[],wr=[],wsp=[],wph=[],wl=[];
 for(let i=0;i<rx.length;i++){
  if(rt[i]===1){
   if(s>=2&&rnd()<0.7){sx.push(rx[i]+rw[i]/2);sy.push(floorRow-rh[i-1]-2.2)}
   if(rw[i]>=4&&rnd()<0.9*gp(s,4)){
    const bx0=rx[i]+Math.floor(rw[i]/2)-1,br=floorRow-rh[i-1];
    grid[br*W+bx0]=BEATA;
    grid[br*W+bx0+1]=BEATB;
   }
   continue;
  }
  const x0=rx[i],w=rw[i],r=floorRow-rh[i];
  if(i===0){
   if(rt[0]===2){
    grid[(r-1)*W+x0+w-2]=SPRT;
    sx.push(x0+0.9);
   }else sx.push(x0+w-1.2);
   sy.push(r-1.6);
   continue;
  }
  let spiked=false,sawed=false;
  if(rt[i]===2){
   grid[(r-1)*W+x0+w-2]=SPRT;
  }else if(lv>=0.6&&w>=5&&rnd()<0.3+0.1*lv){
   ws.push(x0+w/2);wy.push(r-0.5);wr.push(0.8+0.2*lv);wsp.push(2+0.4*lv);wph.push(rnd()*TAU);
   sawed=true;
  }else if((w>=5||(d>0.3&&w>=4))&&rnd()<0.25+d*0.6){
   const len=(d>0.5&&w>=7&&rnd()<0.5)?2:1;
   const sk=rnd()<0.75*gp(s,0)?BSPIKE:SPIKE;
   const lo=w>=5?2:1;
   const idx=lo+Math.floor(rnd()*(w-len-lo-1));
   for(let k=0;k<len;k++)grid[(r-1)*W+x0+idx+k]=sk;
   spiked=true;
  }else if(w>=4&&rnd()<0.62*gp(s,0)){
   const idx=1+Math.floor(rnd()*(w-3));
   grid[(r-1)*W+x0+idx]=BSPIKE;
   if(w>=6&&rnd()<0.5)grid[(r-1)*W+x0+Math.min(w-2,idx+2)]=BSPIKE;
   spiked=true;
  }
  if(sawed||(w>=5&&(d>=0.3||spiked))){
   sx.push(x0+1.3,x0+w-1.3);sy.push(r-1.6,r-1.6);
  }else{
   sx.push(x0+w/2);sy.push(r-1.6);
  }
  if(s>=2&&w>=4&&rt[i]===0&&!sawed&&rnd()<0.6){
   sx.push(x0+w/2);sy.push(r-2.4);
  }
  if(w>=3&&!sawed&&!spiked&&rt[i]===0&&r>=8&&rnd()<0.6*gp(s,1)){
   const jx=x0+Math.floor(w/2);
   grid[r*W+jx]=JELLY;
   sx.push(jx+0.5);sy.push(r-4.3);
  }
  if(w>=4&&rt[i]===0&&rnd()<0.75*gp(s,2)){
   wl.push(x0+0.5,r-7,x0+w-0.5,r,(rnd()<0.5?-1:1)*(22+4*Math.min(lv,3)));
  }
 }
 const wpA=[],wpB=[];
 if(rnd()<Math.min(0.95,gp(s,3))){
  const cand=[];
  for(let i=1;i<rx.length;i++)if(rt[i]!==1&&rw[i]>=3)cand.push(i);
  if(cand.length>=4){
   const ai=Math.floor(rnd()*(cand.length-2));
   const bi=Math.min(cand.length-1,ai+2+Math.floor(rnd()*3));
   const a=cand[ai],b=cand[bi];
   wpA.push(rx[a]+rw[a]*0.5,floorRow-rh[a]-2.2);
   wpB.push(rx[b]+rw[b]*0.5,floorRow-rh[b]-2.2);
  }
 }
 startX=rx[0]+1.5;startY=floorRow-1;
 finishRoom(sx,sy,ws,wy,wr,wsp,wph,wl,wpA,wpB);
}
