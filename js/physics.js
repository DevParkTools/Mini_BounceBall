'use strict';
function makeGlow(r,g,b){
 const c=document.createElement('canvas');
 c.width=64;c.height=64;
 const x=c.getContext('2d');
 const gr=x.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba('+r+','+g+','+b+',1)');
 gr.addColorStop(0.35,'rgba('+r+','+g+','+b+',0.35)');
 gr.addColorStop(1,'rgba('+r+','+g+','+b+',0)');
 x.fillStyle=gr;
 x.fillRect(0,0,64,64);
 return c;
}

function solidAt(cx,cy){
 if(cx<0||cx>=cols)return true;
 if(cy<0||cy>=rows)return false;
 const g=grid[cy*cols+cx];
 return g===SOLID||g===JELLY||(g>=BEATA&&(Math.floor(gameT/BEATP)&1)===g-BEATA);
}
function collideSolids(){
 let floorHit=false,jelly=false;
 for(let pass=0;pass<2;pass++){
  const x0=Math.floor(bx-BR),x1=Math.floor(bx+BR),y0=Math.floor(by-BR),y1=Math.floor(by+BR);
  for(let cy=y0;cy<=y1;cy++){
   for(let cx=x0;cx<=x1;cx++){
    if(!solidAt(cx,cy))continue;
    const qx=bx<cx?cx:(bx>cx+1?cx+1:bx);
    const qy=by<cy?cy:(by>cy+1?cy+1:by);
    const dx=bx-qx,dy=by-qy;
    const d2=dx*dx+dy*dy;
    if(d2>=BR*BR)continue;
    let nx=0,ny=-1,pen=BR;
    if(d2>1e-10){
     const dd=Math.sqrt(d2);
     nx=dx/dd;ny=dy/dd;pen=BR-dd;
    }
    bx+=nx*pen;by+=ny*pen;
    const vn=vx*nx+vy*ny;
    if(vn<0){
     if(ny<-0.6){
      if(grid[cy*cols+cx]===JELLY){vy=-BOUNCE*1.4;jelly=true}
      else vy=-BOUNCE;
      floorHit=true;
     }
     else{
      const e=ny>0.6?0.15:0.25;
      vx-=(1+e)*vn*nx;vy-=(1+e)*vn*ny;
     }
    }
   }
  }
 }
 if(jelly){
  squash=1.4;
  sfx.spring();
  shake=Math.max(shake,0.25);
  burst(bx,by+BR,8,2);
  ring(bx,by+BR,0.2,3);
 }
 if(floorHit){
  squash=jelly?1.4:1;
  sfx.bounce();
  burst(bx,by+BR,3,2);
  ring(bx,by+BR,0.15,1.6);
 }
}
function hitRect(r,x0,y0,x1,y1){
 const qx=bx<x0?x0:(bx>x1?x1:bx),qy=by<y0?y0:(by>y1?y1:by);
 const dx=bx-qx,dy=by-qy;
 return dx*dx+dy*dy<r*r;
}
function hazards(){
 const x0=Math.floor(bx-BR),x1=Math.floor(bx+BR),y0=Math.floor(by-BR),y1=Math.floor(by+BR);
 for(let cy=y0;cy<=y1;cy++){
  if(cy<0||cy>=rows)continue;
  for(let cx=x0;cx<=x1;cx++){
   if(cx<0||cx>=cols)continue;
   const g=grid[cy*cols+cx];
   if(g===SPIKE){
    if(hitRect(BR*0.85,cx+0.15,cy+0.5,cx+0.85,cy+1)){die();return}
   }else if(g===BSPIKE){
    if((Math.floor(gameT/BEATP)&1)===1&&hitRect(BR*0.85,cx+0.15,cy+0.5,cx+0.85,cy+1)){die();return}
   }else if(g===SPRT){
    if(vy>0&&hitRect(BR,cx+0.1,cy+0.62,cx+0.9,cy+1)){
     vy=-SPRING;squash=1.3;
     featAnim[featIdx[cy*cols+cx]]=1;
     shake=Math.max(shake,0.35);
     sfx.spring();
     burst(bx,by+BR,10,2);
     ring(bx,by+BR,0.2,3);
    }
   }
  }
 }
 const lim=BR*0.85+SAWR,lim2=lim*lim;
 for(let i=0;i<nSaw;i++){
  const sxp=swX[i]+Math.sin(gameT*swSp[i]+swPh[i])*swRg[i];
  const dx=bx-sxp,dy=by-swY[i];
  if(dx*dx+dy*dy<lim2){die();return}
 }
}
function collect(){
 for(let i=0;i<nStars;i++){
  if(starGot[i])continue;
  const dx=bx-sxA[i];
  if(dx>0.8||dx<-0.8)continue;
  const dy=by-syA[i];
  if(dx*dx+dy*dy<0.55){
   starGot[i]=1;starsLeft--;
   burst(sxA[i],syA[i],14,0);
   burst(sxA[i],syA[i],6,2);
   ring(sxA[i],syA[i],0.2,2.4);
   floatText(sxA[i],syA[i]-0.4,0);
   sfx.star(nStars-starsLeft-1);
   vibrate(8);
   updateHud(true);
   if(starsLeft===0){win();return}
  }
 }
}
function warps(){
 for(let i=0;i<nWarp;i++){
  const dx=bx-wAx[i],dy=by-wAy[i];
  if(dx*dx+dy*dy<0.36){
   burst(bx,by,10,2);ring(bx,by,0.2,3);
   bx=wBx[i];by=wBy[i];
   warpFlag=true;
   burst(bx,by,10,4);ring(bx,by,0.2,3);
   sfx.warp();
   return;
  }
 }
}
function step(dt){
 const play=state===PLAY;
 const target=play?inputDir*MAXV:0;
 const a=(play&&inputDir!==0?ACC:DEC)*dt;
 if(vx<target){vx+=a;if(vx>target)vx=target}
 else if(vx>target){vx-=a;if(vx<target)vx=target}
 if(play&&nWind>0){
  for(let i=0;i<nWind;i++){
   if(bx>wnX0[i]&&bx<wnX1[i]&&by>wnY0[i]&&by<wnY1[i])vx+=wnA[i]*dt;
  }
 }
 vy+=G*dt;
 if(vy>MAXFALL)vy=MAXFALL;
 bx+=vx*dt;by+=vy*dt;
 collideSolids();
 if(!play)return;
 hazards();
 if(state!==PLAY)return;
 collect();
 if(state!==PLAY)return;
 if(nWarp>0)warps();
 if(by>rows+1.5)die();
}
