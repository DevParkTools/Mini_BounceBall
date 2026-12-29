'use strict';
let ac=null,sfxG=null,bgmG=null,bgmStep=0,bgmNext=0,bgmWorld=0;
function ensureAudio(){
 if(!ac){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  try{ac=new AC()}catch(e){ac=null;return}
  sfxG=ac.createGain();sfxG.connect(ac.destination);
  bgmG=ac.createGain();bgmG.connect(ac.destination);
  applyAudioOpts();
  setInterval(bgmTick,100);
 }
 if(ac.state==='suspended')ac.resume();
}
function applyAudioOpts(){
 if(!ac)return;
 sfxG.gain.value=save.sfxV/100*0.9;
 bgmG.gain.value=save.bgmV/100*0.5;
}
function tone(f,d,type,v,f2,delay,dest){
 if(!ac)return;
 const t=ac.currentTime+(delay||0);
 const o=ac.createOscillator(),g=ac.createGain();
 o.type=type;
 o.frequency.setValueAtTime(f,t);
 if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
 g.gain.setValueAtTime(v,t);
 g.gain.exponentialRampToValueAtTime(0.001,t+d);
 o.connect(g);g.connect(dest||sfxG);
 o.start(t);o.stop(t+d+0.02);
}
const sfx={
 bounce(){tone(300,0.09,'sine',0.16,150)},
 star(n){const f=880*Math.pow(2,Math.min(n,12)/12);tone(f,0.1,'triangle',0.22);tone(f*1.5,0.14,'triangle',0.2,0,0.07)},
 die(){tone(420,0.35,'sawtooth',0.18,70)},
 spring(){tone(250,0.25,'square',0.13,900)},
 go(){tone(520,0.1,'square',0.12);tone(780,0.2,'square',0.12,0,0.09)},
 tick(){tone(700,0.04,'square',0.06)},
 clear(){[523,659,784,1046].forEach((f,i)=>tone(f,0.28,'triangle',0.24,0,i*0.12))},
 click(){tone(520,0.05,'square',0.09)},
 warp(){tone(300,0.22,'sine',0.2,1200);tone(1200,0.18,'triangle',0.12,500,0.08)}
};
function degFreq(deg,base){
 const oct=Math.floor(deg/5);
 return base*Math.pow(2,(SCALE5[deg-oct*5]+12*oct)/12);
}
function bgmTick(){
 if(!ac||ac.state!=='running')return;
 const now=ac.currentTime;
 if(bgmNext<now)bgmNext=now+0.05;
 const base=BGM_BASE[bgmWorld],stepT=BGM_STEP[bgmWorld];
 while(bgmNext<now+0.3){
  const s=bgmStep%LEAD.length;
  const n=LEAD[s];
  if(n>=0)tone(degFreq(n,base*2),stepT*0.9,'triangle',0.09,0,bgmNext-now,bgmG);
  if(s%4===0)tone(degFreq(BASS[(s>>2)&7],base*0.5),stepT*2.5,'sine',0.14,0,bgmNext-now,bgmG);
  bgmNext+=stepT;
  bgmStep++;
 }
}
function vibrate(p){
 if(save.vib&&navigator.vibrate)navigator.vibrate(p);
}
