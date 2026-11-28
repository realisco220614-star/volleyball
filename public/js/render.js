// render.js — 코트·선수·공·효과 그리기
const cv=$('cv');let cx=cv.getContext('2d'); // let: 시작 화면 미리 보기 그릴 때 잠깐 다른 캔버스로 바꾼다
let shake=0;
function burst(x,z,y,c,n){for(let i=0;i<n;i++)parts.push({x,z,y:y+.1,vx:rnd(-3,3),vz:rnd(-3,3),vy:rnd(2,6),t:rnd(.3,.7),c});}
const say=(t,s)=>{msg=t;msgT=s;};
// ---------- 그리기: 위에서 비스듬히 내려다본 세로 코트 ----------
const PK=.028,KZ=.82,KH=.62;
let W=0,H=0,S=30,CX=0,CY=0,sand=null,bgCv=null;
const kz=x=>1-x*PK,SX=(x,z)=>CX+z*S*kz(x),SY=(x,h)=>CY-x*S*KZ-(h||0)*S*KH*kz(x);
function resize(){const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
  const top=58,bot=touchOn?(W<H?150:20):18;S=Math.min(W/12.6,(H-top-bot)/18.2);CX=W/2;CY=top+(8.9*KZ+3.1)*S+Math.max(0,(H-top-bot-18.2*S)/2); // 남는 높이는 위아래로 나눠 가운데 놓기
  const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');g.fillStyle='#f3d999';g.fillRect(0,0,160,160);
  for(let i=0;i<420;i++){g.fillStyle=['rgba(190,140,70,.25)','rgba(255,255,255,.35)','rgba(160,110,50,.2)'][i%3];g.fillRect((i*73)%160,(i*131)%160,(i%4)+1,(i%3)+1);}
  sand=cx.createPattern(IMG.sand||c,'repeat');bgCv=makeBg(d);joyHome();}
// 배경 그림: 화면 모양(세로/가로)에 맞는 그림을 골라 화면을 꽉 채우고, 그림의 바닷가 선을 게임의 바닷가 선(SY(11.2))에 맞춘다
function makeBg(d){const key=W<H?'portrait':'landscape',im=IMG.bg[key]||IMG.bg[key==='portrait'?'landscape':'portrait'];if(!im)return null;
  const A=IMG.bg.portrait===im?ASSETS.bg.portrait:ASSETS.bg.landscape,iw=im.naturalWidth,ih=im.naturalHeight,sh=A.shore*ih,seaY=SY(11.2);
  const cover=Math.max(W/iw,H/ih);let sc=Math.max(cover,seaY/sh,(H-seaY)/(ih-sh));sc=Math.min(sc,cover*1.6); // 바닷가 선을 맞추느라 너무 크게 키우지는 않는다
  const ox=(W-iw*sc)/2,oy=clamp(seaY-sh*sc,H-ih*sc,0),c=document.createElement('canvas');c.width=Math.round(W*d);c.height=Math.round(H*d);
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,ox*d,oy*d,iw*sc*d,ih*sc*d);return c;} // img/sand.png 이 있으면 그 무늬를 반복
addEventListener('resize',resize);
function quad(a,b,c2,d,fill,stroke,lw){cx.beginPath();cx.moveTo(...a);cx.lineTo(...b);cx.lineTo(...c2);cx.lineTo(...d);cx.closePath();if(fill){cx.fillStyle=fill;cx.fill();}if(stroke){cx.strokeStyle=stroke;cx.lineWidth=lw||2;cx.stroke();}}
const gp=(x,z,h)=>[SX(x,z),SY(x,h||0)];
function scene(t){if(bgCv)cx.drawImage(bgCv,0,0,W,H);else{cx.fillStyle=sand;cx.fillRect(0,0,W,H);} // 배경 그림이 있으면 그림(바다·파라솔 포함), 없으면 코드 그림
  const seaY=SY(11.2);if(seaY>0&&!bgCv){let g=cx.createLinearGradient(0,0,0,seaY);g.addColorStop(0,'#1e7fd0');g.addColorStop(1,'#56cbe8');cx.fillStyle=g;cx.fillRect(0,0,W,seaY);
    cx.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<10;i++){const wx=((i*173+t*22)%(W+120))-60;cx.fillRect(wx,seaY-8-(i%3)*10,S*1.2,3);}cx.fillStyle='rgba(255,255,255,.9)';cx.fillRect(0,seaY-3,W,4);}
  // 학교 깃발 (양쪽 사이드라인 밖, 자기 팀 쪽)
  if(TM.length)for(const t of[0,1])for(let k=0;k<3;k++){const x=(t?1:-1)*(1.8+k*2.6);for(const s of[-1,1]){const z=s*(CW+1.25),a=gp(x-.9,z),b=gp(x+.9,z);const h=1.1*S*kz(x);
      cx.fillStyle=TM[t].c;cx.fillRect(Math.min(a[0],b[0])-S*.45*kz(x),SY(x+.9)-h,S*.9*kz(x),h);cx.fillStyle=TM[t].d;cx.fillRect(Math.min(a[0],b[0])-S*.45*kz(x),SY(x+.9)-h*.22,S*.9*kz(x),h*.22);
      cx.font=Math.round(S*.42*kz(x))+'px Jua';cx.textAlign='center';cx.textBaseline='middle';const em=IMG.emblem[SCH.indexOf(TM[t].s)];if(em){const es=S*.7*kz(x);cx.drawImage(em,a[0]-es/2,SY(x+.9)-h*.6-es/2,es,es);}else{cx.fillStyle='#fff';cx.fillText(TM[t].s.e,a[0],SY(x+.9)-h*.6);}}}
  quad(gp(-CT,-CW),gp(-CT,CW),gp(CT,CW),gp(CT,-CW),'rgba(255,246,215,.55)');
  if(TM.length){quad(gp(-CT,-CW),gp(-CT,CW),gp(0,CW),gp(0,-CW),TM[0].c+'18');quad(gp(0,-CW),gp(0,CW),gp(CT,CW),gp(CT,-CW),TM[1].c+'18');}
  cx.strokeStyle='rgba(150,110,60,.12)';cx.lineWidth=2;for(let x=-CT+.5;x<CT;x+=.5){cx.beginPath();cx.moveTo(...gp(x,-CW));cx.lineTo(...gp(x,CW));cx.stroke();} // 갈퀴로 고른 모래 결
  quad(gp(-CT,-CW),gp(-CT,CW),gp(CT,CW),gp(CT,-CW),null,'#ffffff',Math.max(3,S*.12));
  for(const s of[-1,1]){const x=s*QUICK_NEAR;cx.save();cx.strokeStyle=TM.length?TM[s>0?1:0].d+'66':'rgba(120,90,50,.35)';cx.lineWidth=Math.max(2,S*.06);cx.setLineDash([S*.3,S*.22]); // 속공 구역 선 (늘 보이는 코트 표시)
    cx.beginPath();cx.moveTo(...gp(x,-CW));cx.lineTo(...gp(x,CW));cx.stroke();cx.restore();}
  if(TM.length)for(const t of[0,1]){const x=(t?1:-1)*(CT+.9);cx.font=Math.round(S*.7*kz(x))+'px Jua';cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle=TM[t].d+'88';cx.fillText(TM[t].s.n,SX(x,0),SY(x));}
  if(!bgCv){umbrella(-CT-.6,CW+2.4,'#ff6b6b');umbrella(CT+.8,-CW-2.3,'#4fb8ff');}}
function umbrella(x,z,c){const bx=SX(x,z),by=SY(x),k=kz(x);cx.fillStyle='rgba(0,0,0,.15)';cx.beginPath();cx.ellipse(bx+S*.4,by,S*1.3*k,S*.5*k,0,0,7);cx.fill();
  cx.fillStyle='#fff';cx.fillRect(bx-2,by-S*2.1*k,4,S*2.1*k);cx.fillStyle=c;cx.beginPath();cx.moveTo(bx-S*1.3*k,by-S*1.8*k);cx.quadraticCurveTo(bx,by-S*2.9*k,bx+S*1.3*k,by-S*1.8*k);cx.closePath();cx.fill();
  cx.fillStyle='rgba(255,255,255,.6)';cx.beginPath();cx.moveTo(bx-S*.4*k,by-S*1.85*k);cx.quadraticCurveTo(bx,by-S*2.8*k,bx+S*.4*k,by-S*1.85*k);cx.closePath();cx.fill();}
function netDraw(){const z0=-CW-.7,z1=CW+.7,P0=gp(0,z0,0),P1=gp(0,z1,0);
  cx.fillStyle='rgba(0,0,0,.14)';cx.fillRect(P0[0],SY(-.35),P1[0]-P0[0],S*.25); // 네트 그림자
  for(const z of[z0,z1]){const a=gp(0,z,0),b=gp(0,z,NET+.25);cx.fillStyle='#e8e8e8';cx.fillRect(a[0]-S*.1,b[1],S*.2,a[1]-b[1]);cx.fillStyle='#999';cx.fillRect(a[0]-S*.12,a[1]-S*.12,S*.24,S*.12);}
  const t0=gp(0,z0,NET),t1=gp(0,z1,NET),b0=gp(0,z0,NET-1),b1=gp(0,z1,NET-1);
  quad(b0,b1,t1,t0,'rgba(30,30,50,.28)');cx.strokeStyle='rgba(20,20,40,.55)';cx.lineWidth=1;
  for(let z=z0;z<=z1+.01;z+=.35){const a=gp(0,z,NET-1),b=gp(0,z,NET);cx.beginPath();cx.moveTo(...a);cx.lineTo(...b);cx.stroke();}
  for(let y=NET-1;y<=NET;y+=.2){cx.beginPath();cx.moveTo(...gp(0,z0,y));cx.lineTo(...gp(0,z1,y));cx.stroke();}
  cx.fillStyle='#fff';cx.fillRect(t0[0],t0[1]-S*.08,t1[0]-t0[0],S*.16);cx.fillRect(b0[0],b0[1]-S*.05,b1[0]-b0[0],S*.08);
  for(const z of[-CW,CW]){const a=gp(0,z,NET),b=gp(0,z,NET+.9);cx.strokeStyle='#ff4d4d';cx.lineWidth=S*.07;cx.beginPath();cx.moveTo(...a);cx.lineTo(...b);cx.stroke();}}
// 등번호: 짙은 팀 색 숫자에 흰 테두리 (밝은 유니폼·어두운 원정 유니폼 모두 잘 보이게)
function jerseyNum(p,T,x,y,size){cx.save();cx.font=Math.round(size)+'px Jua';cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
  cx.lineWidth=Math.max(2,size*.18);cx.strokeStyle='rgba(255,255,255,.9)';cx.strokeText(p.jersey,x,y);cx.fillStyle=T.d;cx.fillText(p.jersey,x,y);cx.restore();}
// 등: 이름(있으면)과 등번호. 이름은 폭에 맞게 글자 크기를 줄인다
function backPrint(p,T,x,nameY,numY,maxW,numSize){if(p.bname){cx.save();let fs=numSize*.62;cx.font=Math.round(fs)+'px Jua';const w=cx.measureText(p.bname).width;
    if(w>maxW){fs*=maxW/w;cx.font=Math.round(fs)+'px Jua';}cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=Math.max(2,fs*.22);
    cx.strokeStyle='rgba(255,255,255,.9)';cx.strokeText(p.bname,x,nameY);cx.fillStyle=T.d;cx.fillText(p.bname,x,nameY);cx.restore();}
  jerseyNum(p,T,x,numY,numSize);}
// 장신구 그리기 (코드 캐릭터·그림 캐릭터 함께 씀)
function accGlasses(x,y,d,ang,s){cx.save();cx.translate(x,y);cx.rotate(ang);cx.fillStyle='#1b1b29';cx.strokeStyle='#1b1b29';cx.lineWidth=Math.max(1.2,s*.3);
  for(const k of[-1,1]){cx.beginPath();cx.ellipse(k*d/2,0,s*1.15,s*.85,0,0,7);cx.fill();}
  cx.beginPath();cx.moveTo(-d/2+s,-s*.3);cx.lineTo(d/2-s,-s*.3);cx.stroke();
  cx.fillStyle='rgba(255,255,255,.6)';for(const k of[-1,1]){cx.beginPath();cx.ellipse(k*d/2-s*.4,-s*.3,s*.32,s*.17,-.5,0,7);cx.fill();}cx.restore();}
function accNecklace(x,y,w,back){cx.save();cx.lineCap='round';cx.strokeStyle='#e0a800';cx.lineWidth=Math.max(1.5,w*.08);cx.beginPath();
  if(back){cx.moveTo(x-w*.42,y+w*.02);cx.quadraticCurveTo(x,y+w*.2,x+w*.42,y+w*.02);cx.stroke();}
  else{cx.moveTo(x-w*.5,y);cx.quadraticCurveTo(x,y+w*.85,x+w*.5,y);cx.stroke();const py=y+w*.43+w*.1;
    cx.fillStyle='#ffd23f';cx.strokeStyle='#8a6500';cx.lineWidth=Math.max(1,w*.04);cx.beginPath();cx.moveTo(x,py-w*.14);cx.lineTo(x+w*.11,py);cx.lineTo(x,py+w*.14);cx.lineTo(x-w*.11,py);cx.closePath();cx.fill();cx.stroke();}
  cx.restore();}
function accBracelet(x,y,r){cx.save();const cols=['#ff4fa3','#ffd23f','#3d8bff','#2ecc71','#ff7a2e','#a66bff'];
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;cx.fillStyle=cols[i];cx.strokeStyle='rgba(40,25,30,.6)';cx.lineWidth=1;cx.beginPath();cx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r*.55,r*.42,0,7);cx.fill();cx.stroke();}
  cx.restore();}
function accBand(x0,x1,y,h){cx.save();const m=(x0+x1)/2,bow=h*.5;cx.fillStyle='#ffffff';cx.strokeStyle='rgba(40,25,30,.7)';cx.lineWidth=Math.max(1,h*.12);
  cx.beginPath();cx.moveTo(x0,y-h/2);cx.quadraticCurveTo(m,y-h/2+bow,x1,y-h/2);cx.lineTo(x1,y+h/2);cx.quadraticCurveTo(m,y+h/2+bow,x0,y+h/2);cx.closePath();cx.fill();cx.stroke();
  cx.strokeStyle='#ff3b5c';cx.lineWidth=h*.3;cx.beginPath();cx.moveTo(x0+h*.15,y);cx.quadraticCurveTo(m,y+bow,x1-h*.15,y);cx.stroke();cx.restore();}
// 팀 로고: 엠블럼 그림이 있으면 그림, 없으면 흰 동그라미 안에 학교 이모지
function teamLogo(T,x,y,size){const em=IMG.emblem[SCH.indexOf(T.s)];cx.save();
  if(em)cx.drawImage(em,x-size/2,y-size/2,size,size);
  else{cx.fillStyle='rgba(255,255,255,.92)';cx.strokeStyle=T.d;cx.lineWidth=Math.max(1,size*.08);cx.beginPath();cx.arc(x,y,size*.55,0,7);cx.fill();cx.stroke();
    cx.font=Math.round(size*.72)+'px Jua';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(T.s.e,x,y+size*.04);}
  cx.restore();}
// 시작 화면 미리 보기: 선수 한 명을 앞모습·뒷모습으로 작은 캔버스에 그린다 (게임 그리기 함수를 잠깐 빌려 씀)
function drawPreview(c,num,team){const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth||120,h=c.clientHeight||92;c.width=Math.round(w*d);c.height=Math.round(h*d);
  const s=SCH[cfg.sch[team]],away=team===1&&cfg.sch[0]===cfg.sch[1],col={s,c:away?s.d:s.c,d:away?s.c:s.d},g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
  const keep={cx,S,CX,CY,TM,state};
  try{cx=g;TM=[col,col];state='menu';S=h/3.5;
    for(const tm of[1,0]){CX=w*(tm?.27:.73);CY=h*.94; // 왼쪽 = 앞모습, 오른쪽 = 뒷모습
      drawP({i:num,team:tm,side:tm?1:-1,human:true,num,name:cfg.names[num]||num+'P',bname:cfg.names[num]||'',acc:cfg.acc[num]||{},jersey:7,
        skin:SKIN[(num*3+1)%4],pos:'back',tall:s.tall,x:0,z:0,y:0,ground:true,block:false,act:0,pose:null,poseT:0,anim:0,labelT:0,label:'',want:{},ai:{}});}}
  catch(e){console.warn('미리 보기 실패',e);}
  finally{cx=keep.cx;S=keep.S;CX=keep.CX;CY=keep.CY;TM=keep.TM;state=keep.state;}}
function drawPreviews(){for(const c of document.querySelectorAll('canvas.pv'))drawPreview(c,+c.dataset.num,+c.dataset.team);}
function curPose(p){if(p.block&&!p.ground)return 'block';if(p.pose)return p.pose;if(!p.ground)return 'air';if(p.act>0)return 'ready';return 'idle';}
function drawP(p){const T=TM[p.team],k=kz(p.x),u=S*k*1.12,bx=SX(p.x,p.z),gy=SY(p.x,0),by=gy-p.y*S*KH*k,back=p.team===0,ts=1+p.tall*.3,PI=Math.PI;
  const pose=curPose(p),X=dx=>bx+dx*u,Y=dy=>by-dy*u,dir=a=>[Math.sin(a),Math.cos(a)];
  const seg=(x0,y0,x1,y1,w,c)=>{cx.strokeStyle=c;cx.lineWidth=w*u;cx.lineCap='round';cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x1,y1);cx.stroke();};
  const OL='rgba(40,25,30,.55)';
  // 두 마디 팔다리 (a: 0 = 아래, PI = 위, + = 화면 오른쪽)
  const limb=(sx,sy,a1,l1,a2,l2,w,c1,c2,hand)=>{const x0=X(sx),y0=Y(sy),d1=dir(a1),x1=x0+d1[0]*l1*u,y1=y0+d1[1]*l1*u,d2=dir(a2),x2=x1+d2[0]*l2*u,y2=y1+d2[1]*l2*u;
    seg(x0,y0,x1,y1,w+.06,OL);seg(x1,y1,x2,y2,w*.85+.06,OL);seg(x0,y0,x1,y1,w,c1);seg(x1,y1,x2,y2,w*.85,c2);
    if(hand){cx.fillStyle=OL;cx.beginPath();cx.arc(x2,y2,(hand+.03)*u,0,7);cx.fill();cx.fillStyle=p.skin;cx.beginPath();cx.arc(x2,y2,hand*u,0,7);cx.fill();}return [x2,y2,x1,y1];};
  cx.fillStyle='rgba(0,0,0,.22)';cx.beginPath();cx.ellipse(bx,gy,u*.5*(1-Math.min(.5,p.y*.12)),u*.2,0,0,7);cx.fill();
  const spr=sprFrame(p,pose,back);let ty; // 스프라이트 그림이 있으면 그림으로, 없으면 아래 코드 캐릭터로
  if(spr)ty=drawSprite(p,pose,spr,bx,by,u,ts);else{
  cx.save();if(pose==='spike'){cx.translate(bx,Y(.8));cx.rotate((p.z>0?-1:1)*.14);cx.translate(-bx,-Y(.8));}
  const crouch=pose==='pass'||pose==='over'||pose==='ready'?.2:0,run=Math.sin(p.anim),moving=pose==='idle'&&Math.abs(run)>.01,
    hip=(.74-crouch)*ts,sh=hip+.62*ts,hc=sh+.36; // 엉덩이·어깨·머리 중심 높이
  // 다리 (허벅지는 반바지 색, 아래는 피부, 맨발)
  for(const s of[-1,1]){const lift=!p.ground?(s<0?.22:.08):moving?Math.max(0,run*s)*.16:0,knee=crouch?.14*s:0;
    const top=[X(s*.13),Y(hip)],kn=[X(s*.15+knee),Y((hip+lift)/2+.02)],ft=[X(s*.15),Y(lift)];
    seg(top[0],top[1],kn[0],kn[1],.24,OL);seg(kn[0],kn[1],ft[0],ft[1],.2,OL);seg(top[0],top[1],kn[0],kn[1],.19,T.d);seg(kn[0],kn[1],ft[0],ft[1],.15,p.skin);
    cx.fillStyle=p.skin;cx.strokeStyle=OL;cx.lineWidth=1.5;cx.beginPath();cx.ellipse(ft[0]+s*u*.03,ft[1],u*.1,u*.06,0,0,7);cx.fill();cx.stroke();}
  // 반바지·상의 (둥근 모서리)
  const rr=(x,y,w,h,r,c)=>{cx.fillStyle=c;cx.strokeStyle=OL;cx.lineWidth=2;cx.beginPath();if(cx.roundRect)cx.roundRect(X(x),Y(y+h),w*u,h*u,r*u);else cx.rect(X(x),Y(y+h),w*u,h*u);cx.fill();cx.stroke();};
  rr(-.3,hip-.12,.6,.26,.08,T.d);rr(-.31,hip+.06,.62,sh-hip+.02,.14,T.c);
  cx.fillStyle='rgba(255,255,255,.85)';cx.fillRect(X(-.31),Y(hip+.24),.62*u,.05*u); // 유니폼 흰 줄
  if(back)backPrint(p,T,bx,Y(hip+(sh-hip)*.7),Y(hip+(sh-hip)*(p.bname?.3:.55)),u*.6,u*(p.bname?.32:.42));else teamLogo(T,X(.15),Y(sh-.14),u*.24); // 등 = 이름·등번호, 앞 = 입은 사람 왼쪽 가슴(화면 오른쪽) 팀 로고
  // 팔 그리기 (자세마다 다르게)
  const ARM=.15,sw=Math.sin(p.anim)*.45;let A;
  if(pose==='pass'||pose==='over')A={r:[-.5,.32,-.62,.3],l:[.5,.32,.62,.3],join:1};       // 리시브: 두 팔을 앞으로 모아 손목을 붙인다
  else if(pose==='set')A={r:[PI-.95,.28,PI+.55,.26],l:[-(PI-.95),.28,-(PI+.55),.26],up:1}; // 토스: 팔꿈치 벌리고 손은 이마 위로
  else if(pose==='spike')A={r:[PI-.25,.32,PI-.08,.32],l:[-.75,.3,-.35,.28],up:1};       // 스파이크: 오른팔 쭉 위로, 왼팔은 앞으로
  else if(pose==='block')A={r:[PI-.18,.33,PI-.12,.33],l:[-(PI-.18),.33,-(PI-.12),.33],up:1,big:1}; // 블로킹: 두 팔 쭉, 손바닥 넓게
  else if(pose==='air')A={r:[PI-1,.3,PI-.55,.28],l:[-(PI-1),.3,-(PI-.55),.28],up:1};
  else if(pose==='ready')A={r:[.4,.3,-.5,.27],l:[-.4,.3,.5,.27]};
  else A={r:[.18+(moving?sw:0),.3,.3+(moving?sw*.6:0),.28],l:[-.18+(moving?sw:0),.3,-.3+(moving?sw*.6:0),.28]};
  let hands=null;const drawArms=()=>{const hs=A.big?.12:.085,a=limb(.3,sh-.06,A.r[0],A.r[1],A.r[2],A.r[3],ARM,T.c,p.skin,hs),b=limb(-.3,sh-.06,A.l[0],A.l[1],A.l[2],A.l[3],ARM,T.c,p.skin,hs);
    hands=[a,b];if(A.join){cx.fillStyle=p.skin;cx.strokeStyle=OL;cx.lineWidth=2;cx.beginPath();cx.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2,u*.13,u*.08,0,0,7);cx.fill();cx.stroke();}};
  if(!A.up)drawArms();
  // 머리: 큰 둥근 머리 + 머리카락 + 얼굴(앞모습만) + 머리띠
  const hx=bx,hy=Y(hc),R=.36*u,hair=T.s.hair;
  cx.fillStyle=OL;cx.beginPath();cx.arc(hx,hy,R+2,0,7);cx.fill();cx.fillStyle=p.skin;cx.beginPath();cx.arc(hx,hy,R,0,7);cx.fill();
  cx.fillStyle=hair;const spiky=p.i%2; // 남자 선수: 짧은 머리 / 삐죽 머리
  const spikes=(n,h)=>{for(let i=0;i<n;i++){const a=PI*1.05+i*(PI*.9/(n-1)),x0=hx+Math.cos(a)*R*.9,y0=hy+Math.sin(a)*R*.9,ax=hx+Math.cos(a)*R*(1.15+h),ay=hy+Math.sin(a)*R*(1.15+h);
    cx.beginPath();cx.moveTo(x0-Math.sin(a)*R*.28,y0+Math.cos(a)*R*.28);cx.lineTo(ax,ay);cx.lineTo(x0+Math.sin(a)*R*.28,y0-Math.cos(a)*R*.28);cx.closePath();cx.fill();}};
  if(back){cx.beginPath();cx.arc(hx,hy,R,PI*.95,PI*2.05);cx.lineTo(hx+R*.92,hy+R*.35);cx.lineTo(hx+R*.5,hy+R*.62);cx.lineTo(hx-R*.5,hy+R*.62);cx.lineTo(hx-R*.92,hy+R*.35);cx.closePath();cx.fill();
    spikes(spiky?6:4,spiky?.28:.08);}
  else{cx.beginPath();cx.arc(hx,hy,R,PI*1.02,PI*1.98);cx.lineTo(hx+R,hy-R*.1);for(let i=0;i<4;i++){const t=1-i/3;cx.lineTo(hx+R*(t*2-1)*.92+R*.15,hy-R*.12+(i%2?R*.26:0));}cx.closePath();cx.fill();
    spikes(spiky?6:4,spiky?.28:.08);
    cx.fillStyle=hair;for(const s2 of[-1,1]){cx.save();cx.translate(hx+s2*R*.38,hy-R*.02);cx.rotate(s2*-.18);cx.fillRect(-R*.17,-R*.05,R*.34,R*.09);cx.restore();} // 진한 눈썹
    cx.fillStyle='#2a1a1a';for(const s2 of[-1,1]){cx.beginPath();cx.ellipse(hx+s2*R*.36,hy+R*.24,R*.09,R*.14,0,0,7);cx.fill();}
    cx.fillStyle='#fff';for(const s2 of[-1,1]){cx.beginPath();cx.arc(hx+s2*R*.36+R*.03,hy+R*.18,R*.04,0,7);cx.fill();}
    cx.strokeStyle='#8a3030';cx.lineWidth=1.8;cx.beginPath();if(pose==='spike'||pose==='block')cx.arc(hx,hy+R*.56,R*.13,0,PI);else{cx.moveTo(hx-R*.12,hy+R*.55);cx.lineTo(hx+R*.12,hy+R*.52);}cx.stroke();}
  cx.strokeStyle=T.c;cx.lineWidth=R*.2;cx.beginPath();cx.arc(hx,hy,R*.98,PI*1.12,PI*1.88);cx.stroke(); // 학교 색 머리띠
  const ac=p.acc||{};if(ac.band)accBand(hx-R*.92,hx+R*.92,hy-R*.5,R*.24);if(ac.glasses&&!back)accGlasses(hx,hy+R*.2,R*.72,0,R*.2);if(ac.necklace)accNecklace(bx,Y(sh+.03),u*.34,back);
  if(A.up)drawArms();
  if(pose==='spike'){cx.strokeStyle='rgba(255,255,255,.9)';cx.lineWidth=u*.1;cx.lineCap='round';cx.beginPath();cx.arc(bx+u*.25,Y(hc+.1),u*1.05,PI*1.15,PI*1.72);cx.stroke();}
  if(ac.bracelet&&hands){const h=hands[back?0:1],t=.3;accBracelet(h[0]+(h[2]-h[0])*t,h[1]+(h[3]-h[1])*t,u*.085);} // 입은 사람 오른손목 (앞모습은 화면 왼쪽)
  if(pose==='set'){cx.strokeStyle='rgba(255,255,255,.8)';cx.lineWidth=2;cx.beginPath();cx.arc(bx,Y(hc+.85),u*.3,PI*1.1,PI*1.9);cx.stroke();}
  cx.restore();
  ty=by-(hc+.72+(A.up?.55:0))*u;}
  const lb=p.human?p.name:'🤖';cx.font=Math.round(u*(p.human?.34:.3))+'px Jua';cx.textAlign='center';cx.textBaseline='middle';const wd=cx.measureText(lb).width+u*.3;
  cx.fillStyle=p.human?T.d:'rgba(30,25,70,.5)';cx.beginPath();if(cx.roundRect)cx.roundRect(bx-wd/2,ty-u*.21,wd,u*.42,u*.2);else cx.rect(bx-wd/2,ty-u*.21,wd,u*.42);cx.fill();cx.fillStyle='#fff';cx.fillText(lb,bx,ty);
  if(state==='serve'||state==='rally'||state==='point'){const g=p.gauge||0,bw=Math.max(wd,u*.9),bh=u*.09,gx=bx-bw/2,gy2=ty+u*.25,full=g>=1; // 슈퍼 스파이크 게이지
    cx.fillStyle='rgba(30,25,70,.45)';cx.fillRect(gx-1,gy2-1,bw+2,bh+2);
    cx.fillStyle=full?(Math.sin(performance.now()/90)>0?'#ffd23f':'#ff7a2e'):T.c;cx.fillRect(gx,gy2,bw*g,bh);
    if(full){cx.font=Math.round(u*.24)+'px Jua';cx.lineWidth=3;cx.strokeStyle='#2a2350';cx.strokeText('🌟 MAX',bx+bw/2+u*.32,gy2+bh/2);cx.fillStyle='#ffd23f';cx.fillText('🌟 MAX',bx+bw/2+u*.32,gy2+bh/2);}}
  let txt='',col='#ffd23f';
  if(p.labelT>0){txt=p.label;col='#ffffff';}
  else if(p.human&&state==='rally'){const q=partnerOf(p);
    if(ball.resp===p){const n=ball.lastTeam===p.team?touches[p.team]:0;txt=p.qWait?'⚡ 공이 오면 치기!':n===0?'▼ 치기 (리시브)':n===1?(Math.abs(q.x)<=QUICK_NEAR?'▼ 치기 (토스) · 네트쪽+치기=속공':'▼ 치기 (토스) · 짝꿍이 네트 앞에 오면 속공'):'▼ 점프 → 방향키+치기!';}
    else if(ball.resp===q&&ball.respTeam===p.team&&ball.lastTeam===p.team&&touches[p.team]===1&&!q.human){const near=Math.abs(p.x)<=QUICK_NEAR;txt=p.qCall?(near?'⚡ 속공 콜! 토스 오면 자동 점프':'⚡ 속공 콜! 네트 앞으로 붙어요'):(near?'점프 = 속공 콜 · 기다리면 오픈':'네트 앞에서 점프 = 속공 콜 · 기다리면 오픈');}
    else if(blockSit(p)&&ball.tgtY>3)txt='▼ 블로킹!';}
  if(txt){const b=p.labelT>0?(.8-p.labelT)*.5*u:Math.abs(Math.sin(performance.now()/160))*.12*u;cx.font=Math.round(u*(p.labelT>0?.42:.3))+'px Jua';cx.lineWidth=4;cx.lineJoin='round';cx.strokeStyle='#2a2350';
    cx.strokeText(txt,bx,ty-u*.5-b);cx.fillStyle=col;cx.fillText(txt,bx,ty-u*.5-b);}}
function drawShadow(){const k=kz(ball.x),s=Math.max(.3,1-ball.y*.09);cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(SX(ball.x,ball.z),SY(ball.x),BR*S*1.25*k*s,BR*S*.6*k*s,0,0,7);cx.fill();
  if(state==='rally'&&ball.resp&&ball.resp.human){const L=at(BR);if(L){cx.strokeStyle=TM[ball.resp.team].d;cx.lineWidth=4;const m=S*.3*kz(L.x),px=SX(L.x,L.z),py=SY(L.x);
    cx.beginPath();cx.moveTo(px-m,py-m*.6);cx.lineTo(px+m,py+m*.6);cx.moveTo(px+m,py-m*.6);cx.lineTo(px-m,py+m*.6);cx.stroke();}}}
function drawBall(){const k=kz(ball.x),bx=SX(ball.x,ball.z),by=SY(ball.x,ball.y),r=BR*S*1.15*k*(1+ball.y*.03);
  if(state==='rally'&&ball.super){cx.save();for(let i=5;i>0;i--){const t=i*.025;cx.globalAlpha=.16*(6-i);cx.fillStyle=i%2?'#ff7a2e':'#ffd23f'; // 슈퍼 스파이크: 불꽃 꼬리
      cx.beginPath();cx.arc(SX(ball.x-ball.vx*t,ball.z-ball.vz*t),SY(ball.x-ball.vx*t,ball.y-ball.vy*t),r*(1+i*.18),0,7);cx.fill();}cx.restore();}
  if(state==='rally'&&(Math.hypot(ball.vx,ball.vz)>9)){cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=r*1.2;cx.lineCap='round';cx.beginPath();cx.moveTo(bx,by);cx.lineTo(bx-ball.vz*S*.04,by+ball.vx*S*.04*KZ+ball.vy*S*.03);cx.stroke();}
  cx.save();cx.translate(bx,by);cx.rotate(ball.rot);if(IMG.ball){cx.drawImage(IMG.ball,-r,-r,r*2,r*2);cx.restore();return;}const cols=['#ffffff','#ff5a5a','#ffffff','#ffd23f','#ffffff','#3d8bff'];
  for(let i=0;i<6;i++){cx.fillStyle=cols[i];cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,r,i*Math.PI/3,(i+1)*Math.PI/3);cx.fill();}
  cx.strokeStyle='rgba(40,30,60,.55)';cx.lineWidth=1.5;cx.beginPath();cx.arc(0,0,r,0,7);cx.stroke();cx.restore();}
function drawFx(f){const bx=SX(f.x,f.z),by=SY(f.x,f.y),a=f.t/.4;cx.globalAlpha=Math.min(1,a*1.5);
  if(f.k==='slash'){cx.strokeStyle=f.c;cx.lineWidth=S*.18;cx.lineCap='round';for(let i=0;i<3;i++){cx.beginPath();cx.moveTo(bx-S*(.9-i*.2),by-S*(.8-i*.5));cx.lineTo(bx+S*.6,by+S*(.2+i*.15));cx.stroke();}
    cx.fillStyle='#fff';cx.beginPath();for(let i=0;i<10;i++){const r=i%2?S*.25:S*.7*(1.2-a),an=i*Math.PI/5;cx.lineTo(bx+Math.cos(an)*r,by+Math.sin(an)*r);}cx.fill();}
  else if(f.k==='super'){const a2=f.t/.6;cx.strokeStyle='#ffd23f';cx.lineWidth=S*.12;cx.beginPath();cx.arc(bx,by,S*(2.2-a2*1.6),0,7);cx.stroke(); // 슈퍼 스파이크: 퍼지는 고리와 별빛
    cx.fillStyle='#fff';cx.beginPath();for(let i=0;i<16;i++){const r=i%2?S*.35:S*1.3*(1.3-a2),an=i*Math.PI/8;cx.lineTo(bx+Math.cos(an)*r,by+Math.sin(an)*r);}cx.fill();}
  else{cx.fillStyle=f.c;for(let i=0;i<6;i++){const an=i*Math.PI/3+f.t*4,r=S*.6*(1.2-a);cx.fillRect(bx+Math.cos(an)*r-3,by+Math.sin(an)*r-3,6,6);}}
  cx.globalAlpha=1;}
// 속공 구역: 사람이 있는 팀이 토스할 차례면 네트에서 QUICK_NEAR 떨어진 곳에 점선
function quickZone(){if(state!=='rally')return;const t=ball.lastTeam;if(t<0||touches[t]!==1||!P.some(p=>p.human&&p.team===t))return;
  const x=(t?1:-1)*QUICK_NEAR,a=.35+.2*Math.abs(Math.sin(performance.now()/250));cx.save();
  quad(gp(0,-CW),gp(0,CW),gp(x,CW),gp(x,-CW),TM[t].c+'40'); // 네트와 선 사이를 팀 색으로 칠하기
  cx.strokeStyle=TM[t].d;cx.globalAlpha=.4+a;cx.lineWidth=Math.max(3,S*.1);cx.setLineDash([S*.35,S*.25]);
  cx.beginPath();cx.moveTo(...gp(x,-CW));cx.lineTo(...gp(x,CW));cx.stroke();cx.setLineDash([]);cx.globalAlpha=1;
  const lx=SX(x,CW)+S*.2,ly=SY(x/2),tx='⚡ 속공 구역';cx.font=Math.round(S*.4*kz(x))+'px Jua';cx.textAlign='left';cx.textBaseline='middle';
  cx.lineWidth=4;cx.lineJoin='round';cx.strokeStyle='#fff';cx.strokeText(tx,lx,ly);cx.fillStyle=TM[t].d;cx.fillText(tx,lx,ly);cx.restore();} // 사람이 있는 팀이 토스할 차례면 강조
function dots(){if(state!=='rally'||ball.lastTeam<0||!touches[ball.lastTeam])return;const t=ball.lastTeam,x=t?CT-1:-CT+1,bx=SX(x,-CW-1.1),by=SY(x);
  for(let i=0;i<3;i++){cx.fillStyle=i<touches[t]?TM[t].c:'rgba(255,255,255,.8)';cx.strokeStyle=TM[t].d;cx.lineWidth=2;cx.beginPath();cx.arc(bx,by-i*S*.42,S*.16,0,7);cx.fill();cx.stroke();}}
function draw(t){cx.save();if(shake>0)cx.translate(rnd(-1,1)*shake*30,rnd(-1,1)*shake*30);cx.clearRect(-50,-50,W+100,H+100);scene(t);
  if(state==='menu'){netDraw();cx.restore();return;}
  drawShadow();dots();quickZone();
  const items=P.map(p=>({x:p.x,d:()=>drawP(p)}));items.push({x:ball.x,d:drawBall});
  for(const q of parts)items.push({x:q.x,d:()=>{cx.fillStyle=q.c;cx.fillRect(SX(q.x,q.z)-3,SY(q.x,q.y)-3,6,6);}});
  for(const f of fx)items.push({x:f.x-.01,d:()=>drawFx(f)});
  items.sort((a,b)=>b.x-a.x); // 먼 쪽(위)부터
  let netDone=false;for(const o of items){if(!netDone&&o.x<0){netDraw();netDone=true;}o.d();}if(!netDone)netDraw();
  if(msgT>0&&msg){cx.font=Math.round(Math.min(S*1.05,W/13))+'px Jua';cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=7;
    cx.globalAlpha=Math.min(1,msgT*3);cx.strokeStyle='#2a2350';cx.strokeText(msg,W/2,SY(0,6.2));cx.fillStyle='#fff';cx.fillText(msg,W/2,SY(0,6.2));cx.globalAlpha=1;}
  cx.restore();}
