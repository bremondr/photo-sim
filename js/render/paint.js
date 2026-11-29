import { css, gray, rng } from '../colour.js';
import { rt } from '../runtime.js';
import { SC } from '../scenes.js';
import { clamp } from '../util.js';

function sty(col,em){
 if(rt.PM==='c'){const k=rt.PK,h=rt.HZ;let r=col[0]*k,g=col[1]*k,b=col[2]*k;if(rt.GRD){const l=.3*r+.59*g+.11*b;r=(l+(r-l)*rt.GRD.s)*rt.GRD.t[0];g=(l+(g-l)*rt.GRD.s)*rt.GRD.t[1];b=(l+(b-l)*rt.GRD.s)*rt.GRD.t[2]}rt.PG.fillStyle=`rgb(${(r*(1-h)+rt.HC[0]*h)|0},${(g*(1-h)+rt.HC[1]*h)|0},${(b*(1-h)+rt.HC[2]*h)|0})`;return true}
 if(rt.PM==='d'){rt.PG.fillStyle=gray(rt.PZ);return true}
 if(em){rt.PG.fillStyle=css(em);return true}return false}
const R=(x,y,w,h,col,em)=>{if(sty(col,em))rt.PG.fillRect(x,y,w,h)};
const E=(x,y,rx,ry,col,em)=>{if(!sty(col,em))return;rt.PG.beginPath();rt.PG.ellipse(x,y,Math.max(rx,.001),Math.max(ry,.001),0,0,6.2832);rt.PG.fill()};
const P=(pts,col,em)=>{if(!sty(col,em))return;rt.PG.beginPath();rt.PG.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)rt.PG.lineTo(pts[i][0],pts[i][1]);rt.PG.closePath();rt.PG.fill()};
const L=(x1,y1,x2,y2,w,col,em)=>{if(!sty(col,em))return;rt.PG.strokeStyle=rt.PG.fillStyle;rt.PG.lineWidth=w;rt.PG.lineCap='round';rt.PG.beginPath();rt.PG.moveTo(x1,y1);rt.PG.lineTo(x2,y2);rt.PG.stroke()};
const RING=(x,y,r,w,col)=>{if(!sty(col))return;rt.PG.strokeStyle=rt.PG.fillStyle;rt.PG.lineWidth=w;rt.PG.beginPath();rt.PG.arc(x,y,r,0,6.2832);rt.PG.stroke()};
const jit=(c,r,a)=>[clamp(c[0]+(r()-.5)*a,0,255),clamp(c[1]+(r()-.5)*a,0,255),clamp(c[2]+(r()-.5)*a,0,255)];

/* light in the drawers: SUN is the light direction in camera space (x right, y up, z away) plus the shade-side level */

const shadeF=(nx,ny,nz)=>{if(!rt.SUN)return 1;const l=Math.max(0,nx*rt.SUN.x+ny*rt.SUN.y+nz*rt.SUN.z);return rt.SUN.amb*(1-rt.SUN.hemi+rt.SUN.hemi*(.5+.5*ny))+(1-rt.SUN.amb)*l};
const shc=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
const sph=(bx,by,cx,cy,R)=>{const nx=clamp((bx-cx)/R,-1,1),ny=clamp((by-cy)/R,-1,1);return shadeF(nx,ny,-Math.sqrt(Math.max(.04,1-nx*nx-ny*ny)))};
export const DR={
 tree(o){const r=rng(o.seed),sd=SC().shade&&rt.SUN;
  const th=o.h*.64;if(sd){R(-.11,0,.11,th,shc([88,64,44],shadeF(-.9,0,-.4)));R(0,0,.11,th,shc([88,64,44],shadeF(.9,0,-.4)))}else R(-.11,0,.22,th,[88,64,44]);
  const base=SC().cond==='overcast'?[70,104,66]:[40,92,38];if(!sd&&SC().ds>=.5){E(-o.r*.5,.05,o.r*1.5,.16,[58,98,40])}
  const cy=o.h*.72,CR=o.r*.8;
  for(let i=0;i<13;i++){const a=r()*6.28,d=Math.sqrt(r());const bx=Math.cos(a)*o.r*.75*d,by=cy+Math.sin(a)*o.r*.55*d;E(bx,by,o.r*(.3+r()*.2),o.r*(.26+r()*.18),sd?shc(jit(base,r,34),sph(bx,by,0,cy,CR)):jit(base,r,34))}
  for(let i=0;i<46;i++){const a=r()*6.28,d=Math.sqrt(r());const bx=Math.cos(a)*o.r*d,by=cy+Math.sin(a)*o.r*.72*d;const c=jit([base[0]+34,base[1]+44,base[2]+16],r,40);E(bx,by,.11,.11,sd?shc(c,sph(bx,by,0,cy,CR*1.2)):c)}},
 bush(o){const r=rng(o.seed);const gc=[52,106,50],sd=SC().shade&&rt.SUN,BR=o.w*.5;
  for(let i=0;i<8;i++){const bx=(r()-.5)*o.w*.8,by=o.h*(.35+r()*.2);E(bx,by,o.w*(.18+r()*.1),o.h*(.3+r()*.2),sd?shc(jit(gc,r,30),sph(bx,by,0,o.h*.5,BR)):jit(gc,r,30))}
  const n=o.fl?26:40;for(let i=0;i<n;i++){const col=o.fl===1?[238,92,140]:o.fl===2?[250,214,70]:[86,150,66];const bx=(r()-.5)*o.w*.95,by=o.h*(.2+r()*.6);const c=jit(col,r,30);E(bx,by,.05,.05,sd?shc(c,sph(bx,by,0,o.h*.5,BR)):c)}},
 lamp(o){const f=SC().shade&&rt.SUN?shadeF(0,0,-1):1,c=shc([58,58,64],f);R(-.06,0,.12,o.h,c);R(-.06,o.h-.1,.8,.1,c);E(.74,o.h-.1,.24,.1,shc([72,72,78],f));
  if(o.on){E(.74,o.h-.2,.2,.14,[255,232,180],[255,222,160])}},
 bench(o){const f=SC().shade&&rt.SUN?shadeF(0,.3,-1):1,w=shc([120,84,56],f),m=shc([50,50,56],f);R(-.85,.42,1.7,.07,w);R(-.85,.62,1.7,.06,w);R(-.85,.8,1.7,.06,w);R(-.8,0,.07,.42,m);R(.73,0,.07,.42,m);R(-.8,.42,.07,.5,m);R(.73,.42,.07,.5,m)},
 building(o){const r=rng(o.seed),fb=SC().shade&&rt.SUN?shadeF(0,0,-1):1;if(fb!==1)o={...o,col:shc(o.col,fb)};R(-o.w/2,0,o.w,o.h,o.col);R(-o.w/2-.3,o.h,o.w+.6,.5,[o.col[0]*.7,o.col[1]*.7,o.col[2]*.7]);
  for(let yy=1.4;yy<o.h-1.6;yy+=3.2)for(let xx=-o.w/2+1;xx<o.w/2-1.4;xx+=2.3){
   if(o.win==='lit'&&r()>(o.lt||.6))R(xx,yy,1.3,1.7,[110,90,64],[170-r()*50,125-r()*40,70]);
   else R(xx,yy,1.3,1.7,[62,76,94])}},
 backdrop(o){const n=10;for(let i=0;i<n;i++){const t=i/n,c=Math.round(240-t*16);R(-o.w/2,i*o.h/n,o.w,o.h/n+.02,[c,c-1,c-4])}
  E(0,3.2,6,3.6,[244,243,240]);R(-o.w/2,0,o.w,.35,[214,212,208]);E(0,.4,o.w*.4,.55,[228,226,222])},
 softbox(o){L(0,0,0,o.h-.1,.05,[40,40,44]);L(-.5,0,0,.4,.04,[40,40,44]);L(.5,0,0,.4,.04,[40,40,44]);P([[-.35,o.h-.1],[.35,o.h-.1],[.62,o.h+.45],[.35,o.h+1.05],[-.35,o.h+1.05],[-.62,o.h+.45]],[34,34,38]);P([[-.28,o.h],[.28,o.h],[.5,o.h+.45],[.28,o.h+.95],[-.28,o.h+.95],[-.5,o.h+.45]],[236,234,230],[255,240,214])},
 reflector(o){L(0,0,0,1.2,.04,[40,40,44]);L(-.5,0,0,.35,.035,[40,40,44]);L(.5,0,0,.35,.035,[40,40,44]);E(0,1.75,.62,.8,[44,44,48]);E(0,1.75,.56,.74,[214,176,96])},
 plant(o){const r=rng(o.seed),s=o.s,sd=SC().shade&&rt.SUN;R(-.22*s,0,.44*s,.5*s,sd?shc([150,92,60],shadeF(0,0,-1)):[150,92,60]);for(let i=0;i<14;i++){const a=(r()-.5)*2.2,bx=Math.sin(a)*.5*s,by=(.9+r()*.9)*s,c=jit([54,120,58],r,36);E(bx,by,.14*s,.4*s,sd?shc(c,sph(bx,by,0,1.3*s,.7*s)):c)}},
 stool(o){const f=SC().shade&&rt.SUN?shadeF(0,.4,-1):1;R(-.3,.55,.6,.07,shc([112,80,56],f));L(-.24,0,-.2,.55,.04,shc([60,60,64],f));L(.24,0,.2,.55,.04,shc([60,60,64],f))},
 neon(o){R(-o.w/2,o.y,o.w,o.h,[40,30,40],o.col);L(0,0,0,o.y,.05,[40,40,44])},
 bulb(o){E(0,o.h,.13,.13,[255,236,190],[255,232,180])},
 cartail(o){R(-1.05,.28,2.1,.95,[34,34,42]);E(-.75,.72,.11,.08,[120,20,20],[255,40,30]);E(.75,.72,.11,.08,[120,20,20],[255,40,30]);R(-.7,1.1,1.4,.5,[30,30,38])},
 model(o){const sd=SC().shade&&rt.SUN,F=(a,b,c)=>sd?shadeF(a,b,c):1,sh=shc([236,232,224],F(0,.3,-1)),jk=shc([58,86,128],F(0,.35,-.9)),jn=shc([40,44,60],F(0,.05,-1)),sk=shc([226,178,146],F(0,.3,-1)),hr=shc([52,36,28],F(0,1,-.2)),shoe=shc([30,30,34],F(0,.1,-1)),eye=shc([30,30,34],F(0,.3,-1));
  R(-.2,0,.15,.06,shoe);R(.05,0,.15,.06,shoe);
  L(-.12,.06,-.13,.9,.15,jn);L(.12,.06,.13,.9,.15,jn);
  L(-.3,1.02,-.02,1.02,.1,jn);
  P([[-.3,.86],[.3,.86],[.34,1.42],[.2,1.5],[-.2,1.5],[-.34,1.42]],jk);
  P([[-.1,1.5],[.1,1.5],[0,1.28]],sh);
  L(-.34,1.4,-.4,.95,.1,jk);L(.34,1.4,.4,.95,.1,jk);E(-.4,.9,.05,.06,sk);E(.4,.9,.05,.06,sk);
  R(-.045,1.5,.09,.1,sk);E(0,1.74,.11,.14,sk);
  P([[-.125,1.76],[-.11,1.9],[0,1.93],[.11,1.9],[.125,1.76],[.09,1.82],[-.09,1.82]],hr);
  E(-.04,1.74,.012,.012,eye);E(.04,1.74,.012,.012,eye)},
 cyclist(o){const sd=SC().shade&&rt.SUN,F=(a,b,c)=>sd?shadeF(a,b,c):1,red=shc([208,52,48],F(0,.4,-.9)),dk=shc([30,30,36],F(0,.2,-1)),sk=shc([224,176,140],F(0,.3,-1)),gr=shc([150,150,156],F(0,.2,-1)),sp=shc([170,170,176],F(0,.2,-1)),pn=shc([40,40,60],F(0,.1,-1)),hl=shc([240,214,60],F(0,.8,-.6));
  for(const wx of [-.5,.5]){RING(wx,.34,.33,.035,dk);RING(wx,.34,.3,.012,gr);
   for(let i=0;i<16;i++){const a=i*Math.PI/8;L(wx,.34,wx+Math.cos(a)*.3,.34+Math.sin(a)*.3,.006,sp)}}
  const fr=shc([40,70,150],F(0,.2,-1));
  L(-.05,.3,-.26,.78,.04,fr);L(-.26,.78,.38,.74,.035,fr);L(-.05,.3,.38,.74,.04,fr);L(.38,.74,.5,.34,.035,shc([60,60,66],F(0,.2,-1)));L(-.05,.3,-.5,.34,.025,fr);L(-.26,.78,-.5,.34,.025,fr);
  L(.36,.74,.36,.86,.03,dk);L(.3,.88,.5,.88,.035,dk);L(-.3,.8,-.18,.8,.05,dk);
  L(-.28,.9,.14,.6,.13,pn);L(.14,.6,.1,.22,.1,sk);L(.1,.22,.16,.2,.05,dk);
  L(-.28,.92,.2,1.34,.27,red);L(.2,1.3,.47,.9,.08,red);L(.47,.9,.5,.88,.07,dk);
  E(.3,1.48,.12,.115,sk);P([[.17,1.5],[.2,1.64],[.34,1.67],[.43,1.56],[.42,1.5]],hl);E(.34,1.5,.05,.03,dk)}
};
