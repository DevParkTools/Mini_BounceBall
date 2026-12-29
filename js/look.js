'use strict';
const Look=(()=>{
 const lava=GFX.layer(`void main(){vec2 q=vec2(u.x*uA,u.y);float top=.42+.035*sin(q.x*5.+uT*1.1)+.02*sin(q.x*11.-uT*1.7);
vec2 f=vec2(.35+.3*sin(q.y*9.+1.),.22*cos(q.x*3.));float a=fract(uT*.16),b=fract(a+.5),k=abs(a-.5)*2.;vec2 p=q*vec2(3.2,6.);
float n=mix(fbm(p-f*a*2.2),fbm(p-f*b*2.2+3.7),k);
float m=smoothstep(top,top-.012,u.y);
vec3 c=mix(uDeep,uHot,smoothstep(.36,.6,n));c+=vec3(1.,.8,.35)*smoothstep(.045,.0,abs(n-.55))*.55;c+=vec3(1.,.75,.3)*smoothstep(.05,.0,top-u.y)*.8;
float al=0.;vec3 s=vec3(0.);for(int i=0;i<6;i++){float z=float(i)/6.;float d=fbm(vec2(q.x*2.4+z*3.1+uT*.05,u.y*3.4-uT*.22+z*5.));d=smoothstep(.44,.8,d)*smoothstep(1.,.45,u.y)*.34;s+=(1.-al)*d*mix(uHot,vec3(.45,.3,.32),smoothstep(top,1.,u.y+z*.15));al+=(1.-al)*d;}
float g=exp(-max(u.y-top,0.)*5.)*.5*(1.-smoothstep(.75,1.,u.y));
vec3 up=s+uHot*g*(1.-al);float ua=min(1.,al+g*.7);
gl_FragColor=mix(vec4(up,ua),vec4(c,1.),m)*.92;}`,['uDeep','uHot']);
 const xs=new Float32Array(TN+1),ys=new Float32Array(TN+1);
 const COL=['#ffb06a','#8fe0ff','#ffd84a','#d9a6ff'];
 let tick=0,k=0,f=0,prev=-1,stars=0,on=null;
 return{
  back(){
   if(!lava||GFX.level()>2)return;
   const h=Math.round(ch*0.3),step=GFX.level()===0?2:3;
   if(tick++%step===0){
    if(on!==themeIdx){on=themeIdx;lava.set('uDeep',0.55,0.09,0.03);lava.set('uHot',1,0.42,0.1);}
    const w=Math.min(420,Math.round(cw*0.4));
    lava.render(w,Math.max(40,Math.round(w*h/cw)),animT);
   }
   ctx.setTransform(1,0,0,1,0,0);
   ctx.globalAlpha=0.85;
   ctx.drawImage(lava.canvas,0,ch-h,cw,h);
   ctx.globalAlpha=1;
  },
  trail(x,y){
   if(GFX.level()>2||trCount<2)return;
   xs[0]=x;ys[0]=y;
   for(let i=1;i<trCount;i++){const j=(trHead-i+TN*2)%TN;xs[i]=trX[j];ys[i]=trY[j];}
   GFX.ribbon(ctx,xs,ys,trCount,BR*0.8,COL[save.skin]||COL[0],0.75);
  },
  post(x,y){
   if(state!==prev){
    if(state===DEAD)k=1;
    if(state===WIN){k=0.8;f=1;}
    prev=state;
   }
   if(starsLeft<stars&&state!==INTRO)f=Math.max(f,0.75);
   stars=starsLeft;
   if(state!==PAUSE){k*=0.93;f*=0.94;}
   GFX.radial(ctx,cv,k,x,y);
   GFX.flare(ctx,x,y,cw*0.5,ch*0.5,Math.min(cw,ch)*0.34,f);
  }
 };
})();
