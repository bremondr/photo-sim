import { css } from '../colour.js';
import { dofLimits } from '../compose.js';
import { paintShadows } from '../render/shadows.js';
import { SC, sceneObjs } from '../scenes.js';
import { SH, SW } from './view.js';
import { PATH_W, S, camYaw, focusDist, groundCol, groundK, loc2w, pathCol, pathX, subjT } from '../state.js';
import { $ } from '../util.js';

/* ---- above camera: simple 3D projection ---- */
export function drawAbove(g,mode){
 const sc=SC(),cam=S.cam,eye=mode==='eye',pitch=eye?.03:.24,cp=Math.cos(pitch),sp=Math.sin(pitch),yw0=camYaw(),back=eye?4.6:6,side=eye?1.9:0;
 const Ey={x:cam.x-back*Math.sin(yw0)+side*Math.cos(yw0),y:eye?1.65:3.6,z:cam.z-back*Math.cos(yw0)-side*Math.sin(yw0)};
 const yw=eye?Math.atan2(S.subj.x-Ey.x,S.subj.z-Ey.z):yw0,cyw=Math.cos(yw),syw=Math.sin(yw),fv=SW*.95;
 const P3=(X,Y,Z)=>{const ex=X-Ey.x,dy=Y-Ey.y,ez=Z-Ey.z;const dx=ex*cyw-ez*syw,dz=ex*syw+ez*cyw;const zc=-dy*sp+dz*cp,yc=dy*cp+dz*sp;if(zc<.3)return null;return[SW/2+fv*dx/zc,SH*.4-fv*yc/zc,zc]};
 const hzY=SH*.4-fv*Math.tan(pitch);
 let gr=g.createLinearGradient(0,0,0,hzY);gr.addColorStop(0,css(sc.sky[0].map(v=>v*1.0)));gr.addColorStop(1,css(sc.sky[1]));g.fillStyle=gr;g.fillRect(0,0,SW,hzY+1);
 const gcol=sc.gnd;gr=g.createLinearGradient(0,hzY,0,SH);gr.addColorStop(0,css(gcol[1]));gr.addColorStop(1,css(gcol[0].map(v=>v*.9)));g.fillStyle=gr;g.fillRect(0,hzY,SW,SH-hzY);
 { // world-space floor matching the photo: ground colour by distance, haze, path strip
  const kG=groundK(sc);
  const zs=[];for(let z=cam.z-5;z<cam.z+8;z+=1)zs.push(z);for(let z=cam.z+8;z<cam.z+160;z+=Math.max(2,(z-cam.z)*.12))zs.push(z);
  const strip=(x0,x1,za,zb,col,o0=0,o1=0)=>{const q=[P3(x0+o0,0,za),P3(x1+o0,0,za),P3(x1+o1,0,zb),P3(x0+o1,0,zb)];if(q.some(v=>!v))return;g.fillStyle=css(col);g.beginPath();g.moveTo(q[0][0],q[0][1]);for(let i=1;i<4;i++)g.lineTo(q[i][0],q[i][1]);g.closePath();g.fill()};
  for(let i=zs.length-2;i>=0;i--){const za=zs[i],zb=zs[i+1]+.05;strip(cam.x-90,cam.x+90,za,zb,groundCol(sc,kG,Math.max(.6,(za+zb)/2-cam.z)))}
  if(sc.path){for(let i=zs.length-2;i>=0;i--){const za=zs[i],zb=zs[i+1]+.05,zm=Math.max(.6,(za+zb)/2-cam.z);
    strip(-PATH_W,PATH_W,za,zb,pathCol(sc,kG,zm),pathX(sc,za),pathX(sc,zb))}
   g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=1;for(let z=Math.ceil(cam.z);z<cam.z+60;z++){const a=P3(pathX(sc,z)-PATH_W,0,z),b=P3(pathX(sc,z)+PATH_W,0,z);if(a&&b){g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}}}
 }
 g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=1;
 for(let z=-6;z<=66;z+=3){const a=P3(cam.x-40,0,z),b=P3(cam.x+40,0,z);if(a&&b){g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}}
 for(let x=-24;x<=24;x+=3){const a=P3(x,0,cam.z-3),b=P3(x,0,cam.z+70);if(a&&b){g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}}
 paintShadows(g,SW,SH,(X,Z)=>P3(X,0,Z),sceneObjs(sc),{t:subjT(),x:S.subj.x,z:S.subj.z});
 const f=S.f,al=Math.atan(18/f),dl=dofLimits();
 const ground=(pts,fill,stroke,dash)=>{const q=pts.map(p=>P3(p[0],0,p[1]));if(q.some(v=>!v))return;g.beginPath();g.moveTo(q[0][0],q[0][1]);q.slice(1).forEach(v=>g.lineTo(v[0],v[1]));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.setLineDash(dash||[]);g.strokeStyle=stroke;g.lineWidth=1.5;g.stroke();g.setLineDash([])}};
 const W3=(lx,lz)=>loc2w(lx,lz);
 const tn=Math.tan(al),fz=focusDist(),zF=45;
 ground([W3(0,.5),W3(-tn*zF,zF),W3(tn*zF,zF)],'rgba(60,110,210,.16)','rgba(60,110,210,.55)');
 const zn=dl.near,zf=isFinite(dl.far)?Math.min(dl.far,zF):zF;
 ground([W3(-tn*zn,zn),W3(tn*zn,zn),W3(tn*zf,zf),W3(-tn*zf,zf)],'rgba(46,200,110,.34)','rgba(20,120,60,.9)',[6,4]);
 ground([W3(-tn*fz,fz),W3(tn*fz,fz),W3(tn*fz,fz+.12),W3(-tn*fz,fz+.12)],'rgba(10,90,50,.9)');
 /* drawables sorted far->near */
 const dz3=(x,z)=>{const ex=x-Ey.x,ez=z-Ey.z;return ex*syw+ez*cyw};const items=sceneObjs(sc).map(o=>({o,z:dz3(o.x,o.z)}));items.push({o:{t:subjT(),x:S.subj.x,z:S.subj.z},z:dz3(S.subj.x,S.subj.z)});items.push({o:{t:'camera'},z:dz3(cam.x,cam.z)});
 items.sort((a,b)=>b.z-a.z);
 for(const it of items){const o=it.o;
  if(o.t==='camera'){camera3(g,P3,cam,f);continue}
  const b=P3(o.x,0,o.z);if(!b)continue;const u=fv/b[2];
  if(b[0]<-200||b[0]>SW+200)continue;
  const X=(w)=>w*u;
  if(o.t==='tree'){g.fillStyle='#5a4130';g.fillRect(b[0]-X(.18),b[1]-X(o.h*.5),X(.36),X(o.h*.5));g.fillStyle=sc.cond==='overcast'?'#4a7a48':'#3f8a3a';g.beginPath();g.ellipse(b[0],b[1]-X(o.h*.65),X(o.r),X(o.r*.78),0,0,6.3);g.fill();g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(b[0]-X(o.r*.2),b[1]-X(o.h*.72),X(o.r*.55),X(o.r*.4),0,0,6.3);g.fill()}
  else if(o.t==='bush'){g.fillStyle=o.fl===1?'#e0608c':o.fl===2?'#eec840':'#46904a';g.beginPath();g.ellipse(b[0],b[1]-X(o.h*.45),X(o.w/2),X(o.h*.5),0,0,6.3);g.fill();if(o.fl){g.fillStyle='#3f7e3f';g.beginPath();g.ellipse(b[0],b[1]-X(o.h*.2),X(o.w/2.2),X(o.h*.28),0,0,6.3);g.fill()}}
  else if(o.t==='building'||o.t==='backdrop'){const w=X(o.w),h=X(o.h);g.fillStyle=o.col?css(o.col):'#b0b0b2';g.fillRect(b[0]-w/2,b[1]-h,w,h);if(o.win){g.fillStyle='rgba(255,210,120,.65)';for(let yy=1.4;yy<o.h-1.6;yy+=3.2*(o.h>30?2:1))for(let xx=-o.w/2+1;xx<o.w/2-1.4;xx+=2.3*(o.w>20?2:1)){if(((xx*7+yy*13)|0)%3===0)continue;g.fillRect(b[0]+X(xx),b[1]-X(yy+1.7),Math.max(1.5,X(1.3)),Math.max(1.5,X(1.7)))}}}
  else if(o.t==='lamp'){g.fillStyle='#3a3a40';g.fillRect(b[0]-Math.max(1,X(.06)),b[1]-X(o.h),Math.max(2,X(.12)),X(o.h));g.fillRect(b[0],b[1]-X(o.h),X(.8),Math.max(2,X(.1)));if(o.on){g.fillStyle='#ffe29a';g.beginPath();g.arc(b[0]+X(.74),b[1]-X(o.h-.15),Math.max(3,X(.24)),0,6.3);g.fill()}}
  else if(o.t==='softbox'){g.strokeStyle='#333';g.lineWidth=Math.max(1.5,X(.05));g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(b[0],b[1]-X(o.h));g.stroke();g.fillStyle='#fff2d0';g.fillRect(b[0]-X(.55),b[1]-X(o.h+.9),X(1.1),X(1))}
  else if(o.t==='neon'){g.fillStyle=css(o.col);g.fillRect(b[0]-X(o.w/2),b[1]-X(o.y+o.h),X(o.w),X(o.h))}
  else if(o.t==='bulb'){g.fillStyle='#ffe9b0';g.beginPath();g.arc(b[0],b[1]-X(o.h),Math.max(2,X(.15)),0,6.3);g.fill()}
  else if(o.t==='cartail'){g.fillStyle='#2a2a32';g.fillRect(b[0]-X(1.05),b[1]-X(1.4),X(2.1),X(1.4));g.fillStyle='#ff3a2a';g.fillRect(b[0]-X(.86),b[1]-X(.8),X(.22),X(.16));g.fillRect(b[0]+X(.64),b[1]-X(.8),X(.22),X(.16))}
  else if(o.t==='bench'||o.t==='stool'){g.fillStyle='#78543a';g.fillRect(b[0]-X(.85),b[1]-X(.5),X(1.7),X(.1));g.fillRect(b[0]-X(.8),b[1]-X(.4),X(.07),X(.4));g.fillRect(b[0]+X(.73),b[1]-X(.4),X(.07),X(.4))}
  else if(o.t==='plant'){g.fillStyle='#96603c';g.fillRect(b[0]-X(.22*o.s),b[1]-X(.5*o.s),X(.44*o.s),X(.5*o.s));g.fillStyle='#3a8a42';g.beginPath();g.ellipse(b[0],b[1]-X(1.2*o.s),X(.6*o.s),X(.7*o.s),0,0,6.3);g.fill()}
  else if(o.t==='model'){g.fillStyle='#282c3c';g.fillRect(b[0]-X(.2),b[1]-X(.9),X(.4),X(.9));g.fillStyle='#3a5680';g.fillRect(b[0]-X(.32),b[1]-X(1.5),X(.64),X(.65));g.fillStyle='#e2b292';g.beginPath();g.ellipse(b[0],b[1]-X(1.74),X(.11),X(.14),0,0,6.3);g.fill();g.fillStyle='#342418';g.beginPath();g.ellipse(b[0],b[1]-X(1.8),X(.12),X(.12),0,Math.PI,0);g.fill();
   if(S.moving){g.strokeStyle='#e8643c';g.lineWidth=2.5;g.beginPath();g.moveTo(b[0]+X(.6),b[1]-X(1));g.lineTo(b[0]+X(1.2),b[1]-X(1));g.lineTo(b[0]+X(1.2)-6,b[1]-X(1)-5);g.moveTo(b[0]+X(1.2),b[1]-X(1));g.lineTo(b[0]+X(1.2)-6,b[1]-X(1)+5);g.stroke()}
   if(S.focus.mode==='subj'){g.strokeStyle='#2fe68a';g.lineWidth=2;g.strokeRect(b[0]-X(.4)-6,b[1]-X(1.95)-6,X(.8)+12,X(1.95)+12)}}
  else if(o.t==='cyclist'){const k=u;g.save();g.translate(b[0],b[1]);g.scale(k,-k);const w=(x,y,x2,y2,wd,c)=>{g.strokeStyle=c;g.lineWidth=wd;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()};
   for(const wx of [-.5,.5]){g.strokeStyle='#222';g.lineWidth=.05;g.beginPath();g.arc(wx,.34,.33,0,6.3);g.stroke()}
   w(-.05,.3,-.26,.78,.05,'#2846a0');w(-.26,.78,.38,.74,.05,'#2846a0');w(-.05,.3,.38,.74,.05,'#2846a0');w(.38,.74,.5,.34,.04,'#444');
   w(-.28,.92,.2,1.34,.27,'#d03430');w(-.28,.9,.14,.6,.13,'#282840');w(.14,.6,.1,.22,.1,'#e0b08c');g.fillStyle='#e0b08c';g.beginPath();g.arc(.3,1.48,.12,0,6.3);g.fill();g.fillStyle='#f0d63c';g.beginPath();g.arc(.3,1.52,.13,Math.PI,0);g.fill();g.restore();
   if(S.moving){g.strokeStyle='#e8643c';g.lineWidth=2.5;g.beginPath();g.moveTo(b[0]+X(1.3),b[1]-X(.9));g.lineTo(b[0]+X(2.6),b[1]-X(.9));g.lineTo(b[0]+X(2.6)-6,b[1]-X(.9)-5);g.moveTo(b[0]+X(2.6),b[1]-X(.9));g.lineTo(b[0]+X(2.6)-6,b[1]-X(.9)+5);g.stroke()}
   if(S.focus.mode==='subj'){g.strokeStyle='#2fe68a';g.lineWidth=2;g.strokeRect(b[0]-X(.15)-6,b[1]-X(1.65)-6,X(1.2)+12,X(1.7)+12)}}
  it.hit={x:b[0],y:b[1],u};}
 aboveHits=items.filter(i=>i.hit&&i.o.t!=='camera').map(i=>({o:i.o,...i.hit}));
}
export let aboveHits=[];
function camera3(g,P3,cam,f){
 const S3=3,hy=1.5,yw=camYaw(),fx=Math.sin(yw),fz=Math.cos(yw),barrel=(.05+f*.0011)*S3;
 const top=P3(cam.x,hy-.2,cam.z),c0=P3(cam.x,hy,cam.z);if(!c0)return;
 const fvv=SW*.95,u=fvv/c0[2];
 // tripod
 g.strokeStyle='#222';g.lineWidth=2.5;
 for(const l of [[-.45,-.3],[.45,-.3],[0,.45]]){const w=loc2w(l[0],l[1]),q=P3(w[0],0,w[1]);if(q&&top){g.beginPath();g.moveTo(top[0],top[1]);g.lineTo(q[0],q[1]);g.stroke()}}
 const bw=.5*S3*.55*u,bh=.34*S3*.55*u;
 // lens barrel runs away from the viewer: draw it first, the body covers its start
 const front=P3(cam.x+fx*barrel*.55,hy,cam.z+fz*barrel*.55),fr=front||c0,fu=fvv/(front?front[2]:c0[2]);
 const rb=.19*S3*.55*u,rf=.19*S3*.55*fu;
 g.fillStyle='#3d3e45';g.strokeStyle='#000';g.lineWidth=1.5;g.beginPath();g.moveTo(c0[0]-rb,c0[1]);g.lineTo(fr[0]-rf,fr[1]);g.lineTo(fr[0]+rf,fr[1]);g.lineTo(c0[0]+rb,c0[1]);g.closePath();g.fill();g.stroke();
 g.fillStyle='#16171a';g.beginPath();g.ellipse(fr[0],fr[1],rf,rf*.9,0,0,6.3);g.fill();g.stroke();
 g.fillStyle='#4b6aa8';g.beginPath();g.ellipse(fr[0],fr[1],rf*.6,rf*.54,0,0,6.3);g.fill();
 // body seen from behind, with its screen facing the viewer
 g.fillStyle='#2a2b2f';g.beginPath();g.roundRect(c0[0]-bw/2,c0[1]-bh/2,bw,bh,5);g.fill();g.stroke();
 g.fillStyle='#202125';g.fillRect(c0[0]-bw*.2,c0[1]-bh/2-bh*.1,bw*.4,bh*.12);
 const sw=bw*.86,sh=Math.min(bh*.84,sw/1.5),sx=c0[0]-sw/2,sy=c0[1]-sh/2;
 const l=$('#lcd');if(l&&l.width){g.imageSmoothingQuality='high';g.drawImage(l,sx,sy,sw,sh)}
 g.strokeStyle='#0a0a0b';g.lineWidth=1.5;g.strokeRect(sx,sy,sw,sh);
 g.fillStyle='#fff';g.font='600 11px system-ui';g.fillText(f+' mm',c0[0]+bw/2+8,c0[1]+4);
}
