'use strict';
const VS_ROOMS=3;
let VS=null,vsHold=false,vsIdx=0,vsList=[];
const ghost={x:0,y:0,tx:0,ty:0,i:-1,on:false};
function vsRate(){
 if(vsIdx>=VS_ROOMS)return VS_ROOMS*100;
 return vsIdx*100+(state===WIN?100:Math.min(99,Math.round((nStars-starsLeft)/nStars*100)));
}
function vsOpenRoom(){
 startStage(vsList[vsIdx]);
 hudStage.textContent='방 '+(vsIdx+1)+' / '+VS_ROOMS;
 ghost.on=false;
}
function vsRoomDone(){
 if(vsIdx===VS_ROOMS-1)vsIdx=VS_ROOMS;
}
function vsNextRoom(){
 if(vsIdx>=VS_ROOMS||!VS.live){state=CLEAR;return}
 vsIdx++;
 vsOpenRoom();
}
function drawGhost(OX,OY,S){
 if(VS.mode==='ai')vsAiGhost();
 if(!ghost.on||ghost.i!==vsIdx)return;
 ghost.x+=(ghost.tx-ghost.x)*0.16;ghost.y+=(ghost.ty-ghost.y)*0.16;
 ctx.globalAlpha=0.5;
 drawUnitBall(OX+ghost.x*S,OY+ghost.y*S,S*BR,S*BR,BALL_ART[(save.skin+1)%BALL_ART.length],0);
 ctx.setTransform(S,0,0,S,OX,OY);
 ctx.globalAlpha=1;
}
function vsAiGhost(){
 const r=VS.rival.score/100,i=Math.floor(r);
 if(i!==vsIdx||nStars===0){ghost.on=false;return}
 const k=Math.min(nStars-1,Math.floor((r-i)*nStars));
 ghost.tx=sxA[k];ghost.ty=syA[k]+0.6-Math.abs(Math.sin(animT*4))*1.6;
 if(!ghost.on||ghost.i!==i){ghost.x=ghost.tx;ghost.y=ghost.ty}
 ghost.on=true;ghost.i=i;
}

let vsQuitAt=0;
function vsQuit(){
 const n=Date.now();
 if(n-vsQuitAt<2500){mp.leave();return;}
 vsQuitAt=n;
 mp.toast('한 번 더 누르면 대전을 그만둡니다');
}

const mp=DPMulti.setup({
 game:'Mini_BounceBall',version:1,title:'용암 형제 대결',desc:'똑같은 방 세 개를 먼저 건너가면 승리. 흐릿한 공이 상대입니다.',
 rule:'goal',goal:VS_ROOMS*100,time:150,unit:'%',aiScore:[380,560,840],hudTop:64,
 theme:{accent:'#ff4d5e',accentInk:'#ffffff',bg:'#fff3dc',ink:'#2b1d1a',line:'#2b1d1a'},
 onPrepare(m){
  VS=m;vsIdx=0;vsHold=true;
  vsList=[1+Math.floor(m.rand()*5),8+Math.floor(m.rand()*8),20+Math.floor(m.rand()*8)];
  vsOpenRoom();
 },
 onStart(){vsHold=false;last=performance.now()*0.001},
 getScore:vsRate,
 getExtra:()=>({x:+bx.toFixed(2),y:+by.toFixed(2),i:vsIdx}),
 onRival(r){
  const g=r.extra;
  if(!g||VS.mode==='ai')return;
  if(!ghost.on||ghost.i!==g.i){ghost.x=g.x;ghost.y=g.y}
  ghost.on=true;ghost.i=g.i;ghost.tx=g.x;ghost.ty=g.y;
 },
 onEnd(){state=PAUSE;clearInput()},
 onExit(){VS=null;vsHold=false;ghost.on=false;toTitle()}
});
bind('bVersus',()=>mp.open());
DPRotate.button({css:'right:12px;bottom:12px',when:()=>!mp.busy&&screens.title.classList.contains('on')});
