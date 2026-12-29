'use strict';
glowGold=makeGlow(255,210,60);
glowWhite=makeGlow(255,255,255);
glowPurple=makeGlow(190,120,255);
for(let i=0;i<SKIN_COL.length;i++){
 const k=SKIN_COL[i];
 glowSkins.push(makeGlow(k[3],k[4],k[5]));
}
loadArt();
applyUiArt();

loadSave();
buildLogo();
buildSelectUi();
refreshSelect(false);
refreshSettings();
layout();
saveInfo.textContent=saveText();
show('title');
requestAnimationFrame(frame);
