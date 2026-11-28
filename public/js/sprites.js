// sprites.js — 이미지 불러오기: 선수 스프라이트 시트(앞·뒤, 2줄 × 5칸), 학교 엠블럼, 바닥 무늬, 공
// 그림이 없거나 불러오기에 실패하면 IMG 값이 null로 남고, 그리기는 원래 코드 그림을 쓴다.
const ASSETS={front:'img/player_front.png',back:'img/player_back.png',
  bg:{portrait:{src:'img/bg_portrait.jpg',shore:.135},landscape:{src:'img/bg_landscape.jpg',shore:.147}}, // 배경: 세로 화면용·가로 화면용. shore = 모래가 시작하는 높이(그림 높이에 대한 비율)
  sand:'img/sand.png',ball:'img/ball.png',
  emblem:['img/emblem0.png','img/emblem1.png','img/emblem2.png','img/emblem3.png']}; // 엠블럼 순서 = SCH 순서 (번개고, 거목고, 날개고, 불꽃고)
const IMG={bg:{portrait:null,landscape:null},front:null,back:null,sand:null,ball:null,emblem:[null,null,null,null]};
const SPR_COLS=5,SPR_ROWS=2,SPR_N=SPR_COLS*SPR_ROWS; // 2줄 × 5칸: idle, run1, run2, ready, pass / over, set, air, spike, block
const SPR_POSE={idle:0,run1:1,run2:2,ready:3,pass:4,over:5,set:6,air:7,spike:8,block:9};
const SPR_H=200; // 잘라 둔 한 줄의 높이(px). 화면에는 이보다 작게 그려진다
const sheets={front:null,back:null},tints={};

function loadImg(src,ok){const im=new Image();im.onload=()=>{try{ok(im);}catch(e){console.warn('그림 처리 실패: '+src,e);}};im.onerror=()=>{};im.src=src;}

// 빈 줄(틈) 찾기: on(i)가 거짓인 곳에서 나누고, 아주 짧은 틈은 잇고, 너무 작은 조각은 버린다
function findRuns(n,on,minGap,minLen){let runs=[],st=-1;for(let i=0;i<=n;i++){const v=i<n&&on(i);if(v&&st<0)st=i;if(!v&&st>=0){runs.push([st,i-1]);st=-1;}}
  return runs.reduce((o,r)=>{const l=o[o.length-1];if(l&&r[0]-l[1]<minGap)l[1]=r[1];else o.push(r.slice());return o;},[]).filter(r=>r[1]-r[0]>=minLen);}
const evenRuns=(n,k)=>[...Array(k)].map((_,i)=>[Math.round(i*n/k),Math.round((i+1)*n/k)-1]);

// 시트 준비: 마젠타 배경은 투명하게. 초록(상의)·파랑(반바지)은 '비율'과 '밝기'로 기억해 두었다가 학교 색으로 칠한다
function prepSheet(im){const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(im,0,0);
  const d=g.getImageData(0,0,w,h).data; // file:// 로 열면 브라우저가 여기서 막는다 → 코드 캐릭터 사용
  const n=w*h,base=new Uint8ClampedArray(n*4),fs=new Float32Array(n),ks=new Float32Array(n),fp=new Float32Array(n),kp=new Float32Array(n),BG=[250,5,249];
  for(let i=0;i<n;i++){const j=i*4,r=d[j],gg=d[j+1],b=d[j+2];
    const a=clamp(1-(Math.min(r,b)-gg-40)/180,0,1); // 마젠타에 가까울수록 투명 (가장자리는 반투명)
    if(a<=0)continue;
    const R=clamp((r-(1-a)*BG[0])/a,0,255),G=clamp((gg-(1-a)*BG[1])/a,0,255),B=clamp((b-(1-a)*BG[2])/a,0,255);
    const mG=Math.max(R,B),mB=Math.max(R,G);
    const f1=G>mG?clamp(((G-mG)/G-.25)/.6,0,1):0,f2=B>mB?clamp(((B-mB)/B-.25)/.6,0,1):0; // 상의(초록)·반바지(파랑)일수록 1
    fs[i]=f1;ks[i]=Math.min(1.1,G/250);fp[i]=f2;kp[i]=Math.min(1.1,B/250); // 밝기 = 명암
    const rest=1-f1-f2,gray=f1?mG:f2?mB:0;
    base[j]=R*rest+gray*(f1+f2);base[j+1]=G*rest+gray*(f1+f2);base[j+2]=B*rest+gray*(f1+f2);base[j+3]=a*255;}
  const A=(x,y)=>base[(y*w+x)*4+3]>128;
  // 자르기: 틈 찾기 먼저 (2줄 → 줄마다 5칸). 못 찾으면 5×2 격자
  const rowCnt=new Uint32Array(h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(A(x,y))rowCnt[y]++;
  let rows=findRuns(h,y=>rowCnt[y]>1,Math.max(4,h*.01),h*.05),cells=null;
  if(rows.length===SPR_ROWS){cells=[];
    for(const [y0,y1] of rows){const colCnt=new Uint32Array(w);for(let y=y0;y<=y1;y++)for(let x=0;x<w;x++)if(A(x,y))colCnt[x]++;
      const cols=findRuns(w,x=>colCnt[x]>1,Math.max(4,w*.006),w*.01);if(cols.length!==SPR_COLS){cells=null;break;}
      for(const [x0,x1] of cols)cells.push({x0,x1,y0,y1});}}
  if(!cells){cells=[];for(const [y0,y1] of evenRuns(h,SPR_ROWS))for(const [x0,x1] of evenRuns(w,SPR_COLS))cells.push({x0,x1,y0,y1});}
  const frames=cells.map(C=>{let top=h,bot=0;const xs=[];
    for(let y=C.y0;y<=C.y1;y++)for(let x=C.x0;x<=C.x1;x++)if(A(x,y)){if(y<top)top=y;if(y>bot)bot=y;if((x+y)%3===0)xs.push(x);}
    xs.sort((a,b)=>a-b);
    const sx=[],sy=[];for(let y=C.y0;y<=C.y1;y+=2)for(let x=C.x0;x<=C.x1;x+=2)if(fs[y*w+x]>.6){sx.push(x);sy.push(y);} // 상의(초록) 영역
    sx.sort((a,b)=>a-b);sy.sort((a,b)=>a-b);const pc=(a,q)=>a[Math.min(a.length-1,Math.floor(a.length*q))];
    const shirt=sx.length>20?{x0:pc(sx,.04),x1:pc(sx,.96),y0:pc(sy,.04),y1:pc(sy,.96)}:null; // 끝의 몇 % 는 버려 튀는 점 무시
    return {x0:Math.max(0,C.x0-6),x1:Math.min(w-1,C.x1+6),top,bot,shirt,ax:xs.length?xs[xs.length>>1]:(C.x0+C.x1)/2};}); // ax = 몸 가운데(가로 중앙값)
  // 땅 높이: 줄마다 가장 낮은 발끝 (점프 그림은 그만큼 떠 보인다). 한 줄 높이 = 가장 큰 칸 높이
  const per=SPR_COLS,rowH=Math.max(...frames.map(f=>f.bot-f.top))+12;
  frames.forEach((f,i)=>{const r=Math.floor(i/per),ground=Math.max(...frames.slice(r*per,r*per+per).map(q=>q.bot));f.ground=ground;f.y0=Math.max(0,ground+6-rowH);f.y1=Math.min(h-1,ground+6);});
  const f0=frames[0];return {w,h,base,fs,ks,fp,kp,frames,rowH,standH:Math.max(1,f0.bot-f0.top)};}

// 학교 색으로 칠한 10칸 (상의 = 학교 색, 반바지 = 짙은 색. 색 조합마다 한 번만 만든다)
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
function tinted(side,shirt,pants){const key=side+shirt+pants;if(tints[key])return tints[key];const S0=sheets[side];
  const c=document.createElement('canvas');c.width=S0.w;c.height=S0.h;const g=c.getContext('2d'),id=g.createImageData(S0.w,S0.h),o=id.data,C1=hex(shirt),C2=hex(pants);
  for(let i=0,n=S0.w*S0.h;i<n;i++){const j=i*4;o[j+3]=S0.base[j+3];if(!o[j+3])continue;const f1=S0.fs[i],k1=S0.ks[i],f2=S0.fp[i],k2=S0.kp[i],rest=1-f1-f2;
    for(let q=0;q<3;q++)o[j+q]=S0.base[j+q]*rest+C1[q]*k1*f1+C2[q]*k2*f2;}
  g.putImageData(id,0,0);const sc=SPR_H/S0.rowH;
  const LM=typeof SPR_LM!=='undefined'&&SPR_LM.size[0]===S0.w&&SPR_LM.size[1]===S0.h?SPR_LM[side]:null; // 장신구 자리표 (같은 시트일 때만)
  const fr=S0.frames.map((F,i)=>{const fw=F.x1-F.x0+1,fh=F.y1-F.y0+1,fc=document.createElement('canvas');fc.width=Math.max(1,Math.round(fw*sc));fc.height=Math.max(1,Math.round(fh*sc));
    const fg=fc.getContext('2d');fg.imageSmoothingQuality='high';fg.drawImage(c,F.x0,F.y0,fw,fh,0,0,fc.width,fc.height);
    const sh=F.shirt&&{x0:(F.shirt.x0-F.x0)*sc,x1:(F.shirt.x1-F.x0)*sc,y0:(F.shirt.y0-F.y0)*sc,y1:(F.shirt.y1-F.y0)*sc};
    const L=LM&&LM[i],X=x=>(x-F.x0)*sc,Y=y=>(y-F.y0)*sc;
    const lm=L&&{head:[X(L.head[0]),Y(L.head[1]),X(L.head[2]),Y(L.head[3])],neck:[X(L.neck[0]),Y(L.neck[1])],wr:L.wr.map(w=>[X(w[0]),Y(w[1])]),eye:L.eye&&[X(L.eye[0]),Y(L.eye[1]),L.eye[2]*sc,L.eye[3]]};
    return {cv:fc,ax:(F.ax-F.x0)*sc,baseY:(F.ground-F.y0)*sc,top:(F.top-F.y0)*sc,shirt:sh,lm};});
  return tints[key]={fr,standH:S0.standH*sc};}

// 지금 자세에 맞는 칸 고르기 (서브는 spike 자세로 들어온다). 그 쪽 그림이 없으면 null → 코드 캐릭터
const lastAnim=new WeakMap();
function sprFrame(p,pose,back){const side=back?'back':'front';if(!sheets[side])return null;
  const T=TM[p.team],set=tinted(side,T.c,T.d),prev=lastAnim.get(p);lastAnim.set(p,p.anim);const moving=prev!==undefined&&prev!==p.anim;
  const nm=pose==='idle'?(moving?(Math.sin(p.anim)>0?'run1':'run2'):'idle'):pose;
  return {set,f:set.fr[SPR_POSE[nm]??0]};}
// 그리고 나서 이름표 높이(ty)를 돌려준다
function drawSprite(p,pose,spr,bx,by,u,ts){const {set,f}=spr,sc=2.1*ts*u/set.standH; // 서 있는 키 = 코드 캐릭터와 같은 2.1칸 (키 큰 학교는 더 크게)
  const ox=bx-f.ax*sc,oy=by-f.baseY*sc;cx.drawImage(f.cv,ox,oy,f.cv.width*sc,f.cv.height*sc);
  if(f.shirt){const s=f.shirt,w=(s.x1-s.x0)*sc,h=(s.y1-s.y0)*sc,T=TM[p.team];
    if(p.team===0){const mx=ox+(s.x0+s.x1)/2*sc,y0=oy+s.y0*sc; // 뒷모습: 위에 이름, 아래 등번호
      if(p.bname)backPrint(p,T,mx,y0+h*.2,y0+h*.58,w*.92,Math.min(w*.5,h*.42));else jerseyNum(p,T,mx,y0+h*.45,Math.min(w*.62,h*.6));}
    else teamLogo(T,ox+s.x0*sc+w*.7,oy+s.y0*sc+h*.3,Math.min(w,h)*.32);}  // 앞모습: 입은 사람 왼쪽 가슴(화면 오른쪽) 팀 로고
  const ac=p.acc||{},L=f.lm;
  if(L){const P=(q)=>[ox+q[0]*sc,oy+q[1]*sc],front=p.team!==0,hw=(L.head[2]-L.head[0])*sc;
    if(ac.band){const hy=front&&L.eye?oy+(L.head[1]+(L.eye[1]-L.head[1])*.42)*sc:oy+(L.head[1]+(L.head[3]-L.head[1])*.45)*sc;accBand(ox+L.head[0]*sc+hw*.02,ox+L.head[2]*sc-hw*.02,hy,hw*.17);}
    if(ac.glasses&&front&&L.eye){const e=P(L.eye);accGlasses(e[0],e[1],L.eye[2]*sc,L.eye[3],L.eye[2]*sc*.33);}
    if(ac.necklace&&f.shirt){const n=P(L.neck),w=(f.shirt.x1-f.shirt.x0)*sc;accNecklace(n[0],n[1]-w*.02,w*(front?.42:.36),!front);}
    if(ac.bracelet&&L.wr.length){const ws=L.wr.map(P).sort((a,b)=>a[0]-b[0]),q=front?ws[0]:ws[ws.length-1];accBracelet(q[0],q[1],u*.085);}} // 입은 사람 오른손목
  const PI=Math.PI,headY=by-(f.baseY-f.top)*sc;
  if(pose==='spike'){cx.strokeStyle='rgba(255,255,255,.9)';cx.lineWidth=u*.1;cx.lineCap='round';cx.beginPath();cx.arc(bx+u*.25,headY+u*.5,u*1.05,PI*1.15,PI*1.72);cx.stroke();} // 스윙 궤적
  return headY-u*.36;}

// 불러오기 시작
for(const side of['front','back'])loadImg(ASSETS[side],im=>{IMG[side]=im;try{sheets[side]=prepSheet(im);drawPreviews();}catch(e){sheets[side]=null;console.warn('스프라이트 시트를 쓸 수 없어 코드 캐릭터로 그려요. (파일을 직접 열었다면 웹 서버로 열어 주세요)',e);}});
for(const k of['portrait','landscape'])loadImg(ASSETS.bg[k].src,im=>{IMG.bg[k]=im;resize();});
loadImg(ASSETS.sand,im=>{IMG.sand=im;resize();});
loadImg(ASSETS.ball,im=>{IMG.ball=im;});
ASSETS.emblem.forEach((src,i)=>loadImg(src,im=>{IMG.emblem[i]=im;renderSchools();}));
