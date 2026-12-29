'use strict';
if(save.res===0)DPQuality.seed('low');
else if(save.res===1)DPQuality.seed('high');
DPQuality.onChange(queueLayout);
const optSwitch=(tab,label,k,hint)=>({tab,type:'toggle',label,hint,get:()=>!!save[k],set:v=>{save[k]=v?1:0}});
const optVol=(label,k)=>({tab:'sound',type:'range',label,min:0,max:100,step:5,format:v=>Math.round(v)+'%',get:()=>save[k],set:v=>{save[k]=v},done:()=>{ensureAudio();sfx.click()}});
DPSettings.setup({
 theme:{bg:'#fff3dc',text:'#2b1d1a',accent:'#ff8a3d',accentText:'#2b1d1a',line:'#2b1d1a',off:'#d8c3a5'},
 onChange(){applyAudioOpts();refreshArrows();writeSave()},
 rows:[
  optVol('배경음','bgmV'),
  optVol('효과음','sfxV'),
  { tab: 'screen', type: 'toggle', label: '특수 효과', hint: '끄면 화면이 단순해지고 배터리를 아낍니다', get: () => GFX.on, set: v => { GFX.on = v; } },
  {tab:'screen',type:'choice',label:'프레임 제한',options:[[0,'없음'],[1,'60'],[2,'30']],get:()=>save.fps,set:v=>{save.fps=v}},
  {tab:'control',type:'choice',label:'이동 방식',hint:'좌우 반씩 누르거나, 누른 채 밀어서 움직입니다',options:[[0,'좌우 누르기'],[1,'밀어서']],get:()=>save.move,set:v=>{save.move=v;clearInput()}},
  optSwitch('control','터치 화살표','arrows'),
  optSwitch('control','진동','vib'),
  {tab:'game',type:'choice',label:'뛰는 사람',hint:()=>'별점 '+SKIN_NEED.slice(1).join(', ')+'개에 한 명씩 열려요 (현재 '+rateSum()+')',options:()=>SKIN_NAMES.map((n,i)=>[i,n+(rateSum()<SKIN_NEED[i]?' 🔒':'')]),get:()=>save.skin,set:v=>{if(rateSum()>=SKIN_NEED[v])save.skin=v}},
  {tab:'game',type:'button',label:'대전 그만두기',text:'나가기',danger:true,close:true,when:()=>!!VS,run:()=>mp.leave()}
 ]
});
