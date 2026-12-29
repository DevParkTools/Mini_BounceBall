'use strict';
function applyUiArt(){
 const set=(id,k)=>{
  const el=$(id).querySelector('i');
  el.textContent='';
  el.className='art';
  el.style.backgroundImage='url('+ART_SRC[k]+')';
 };
 set('bStart','icon_play');
 set('bSettings','icon_gear');
 set('bSaveMenu','icon_disk');
 set('bResume','icon_play');
 set('bPSettings','icon_gear');
 set('bPRetry','icon_retry');
 set('bPSelect','icon_grid');
 set('bCSelect','icon_grid');
 set('bNext','icon_play');
 for(const [id,k] of [['bPause','icon_pause'],['bRetry','icon_retry']]){
  const el=$(id);
  el.textContent='';
  el.classList.add('art');
  el.style.backgroundImage='url('+ART_SRC[k]+')';
 }
 const star='url('+ART_SRC.stars+')';
 for(let i=0;i<3;i++){
  const el=$('cs'+i);
  el.textContent='';
  el.style.backgroundImage=star;
 }
}

function buildLogo(){
 const el=$('logo');
 const txt='바닥은 용암이다';
 let n=0;
 for(let i=0;i<txt.length;i++){
  const s=document.createElement('span');
  s.style.setProperty('--i',i);
  if(txt[i]===' ')s.className='gap';
  else{
   const im=new Image();
   im.src=ART_SRC['letter'+n++];
   im.alt=txt[i];
   s.appendChild(im);
  }
  el.appendChild(s);
 }
}
