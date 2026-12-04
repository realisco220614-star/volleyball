// rules.js — 경기 상태, 선수 만들기, 치기(터치 수), 서브, 득점, 앞뒤 자리 바꾸기
// ---------- 상태 ----------
let P=[],TM=[],state='menu',paused=false,score=[0,0],serveTeam=0,server=null,stT=0,touches=[0,0],plan=['open','open'],msg='',msgT=0,parts=[],fx=[];
// roster: 방 놀이 자리표 [{seat,name,acc,me,conn,assist}] (없으면 이 기기에서 하는 1~4명: HUMANS[cfg.mode])
function makePlayers(roster){const hs=roster?roster.map(r=>r.seat):HUMANS[cfg.mode];let n=0;
  TM=[0,1].map(t=>{const s=SCH[cfg.sch[t]],away=t===1&&cfg.sch[0]===cfg.sch[1];return {s,c:away?s.d:s.c,d:away?s.c:s.d};}); // 같은 학교끼리면 위 팀은 원정 유니폼
  P=[0,1,2,3].map(i=>{const team=i<2?0:1,side=team?1:-1,human=hs.includes(i),s=TM[team].s,r=roster&&roster.find(r=>r.seat===i);
    const num=!human?0:r?(r.me?1:10+i):++n; // 방 놀이: 이 기기 선수 = 1번(이 기기 조작), 다른 기기 선수 = 10번대(받은 움직임)
    const name=r?r.name:human?(cfg.names[num]||num+'P'):'컴퓨터';
    return {i,team,side,human,num,me:!!(r&&r.me),conn:r&&r.conn||null,netMv:r&&r.conn?[0,0]:null,assist:r?r.assist:undefined,
      name,bname:r?(r.name||''):human?(cfg.names[num]||''):'',acc:r?{...(r.acc||{})}:human?{...(cfg.acc[num]||{})}:{},skin:SKIN[(i*3+1)%4],pos:i%2?'front':'back',
      spd:s.spd,jv:JV*s.jump,tall:s.tall,pow:s.pow,x:0,z:0,y:0,vy:0,ground:true,block:false,act:0,pose:null,poseT:0,label:'',labelT:0,want:{},anim:0,ai:{},gauge:0};});
  for(const t of[0,1]){const used=[];for(const p of P)if(p.team===t){let k;do k=1+Math.floor(Math.random()*20);while(used.includes(k));used.push(k);p.jersey=k;}}} // 등번호: 팀 안에서 겹치지 않게 1~20 무작위
const partnerOf=p=>P.find(q=>q.team===p.team&&q!==p);
const homeOf=p=>({x:p.side*HOME[p.pos].x,z:HOME[p.pos].z*(p.team?-1:1)});
const spikeH=p=>p.jv*p.jv/(2*PG)*.85+2.25+p.tall;
function assignResp(excl){const L=at(1.2);ball.resp=null;if(!L)return;const team=L.x<0?0:1;let best=null,bd=1e9;
  for(const p of P){if(p.team!==team||p===excl||(p===ball.last&&ball.lastTeam===team&&!ball.byBlock))continue;const d=Math.hypot(p.x-L.x,p.z-L.z);if(d<bd){bd=d;best=p;}} // 방금 친 사람은 담당에서 빼기 (투터치 금지)
  ball.resp=best;ball.respTeam=team;const Lv=LV[cfg.lv];
  if(best&&!best.human){const recv=ball.lastTeam!==team,dig=ball.spike&&recv?Lv.dig*ball.spike**BAL.powDig:0; // 센 스파이크는 컴퓨터도 못 받을 때가 있다
    best.ai.miss=Math.random()<Math.max((partnerOf(best).human?Lv.miss*.5:Lv.miss)*(recv?1:BAL.ownMiss),dig);best.ai.noJump=Math.random()>Lv.jump;
    best.ai.leave=(Math.abs(L.x)>CT+.7||Math.abs(L.z)>CW+.7)&&ball.lastTeam!==team;} // 상대가 친 공이 밖으로 나가면 그냥 둔다
  for(const p of P){p.ai.willBlock=Math.random()<Lv.block*TM[p.team].s.block*(ball.quick?.35:1);p.ai.react=rnd(.05,.22);}}
// ---------- 치기: 리시브 → 토스(오픈·속공) → 스파이크 ----------
function lab(p,t){p.label=t;p.labelT=.8;}
function hit(p,o){o=o||{};const t=p.team,dir=-p.side,Lv=LV[cfg.lv],err=p.human?0:Lv.err,q=partnerOf(p);
  if(ball.lastTeam!==t)touches[t]=0;touches[1-t]=0;touches[t]++;
  if(touches[t]>3){point(1-t,'네 번 쳤어요!');return;}
  const air=!p.ground&&!p.block&&ball.y>NET+.2&&Math.abs(ball.x)<4.5;let v,type,sup=false;
  const wasQuick=ball.quick; // 속공 토스로 온 공인지
  type=air?'spike':touches[t]>=3?'over':touches[t]===1?'pass':'set';ball.quick=false;
  if(type==='pass'){v=lob(p.side*clamp(Math.abs(q.x),1.6,6),clamp(q.z,-3.2,3.2)+rnd(-err,err),1.6,Math.max(ball.y+1.8,5));ball.tgtY=1.2;lab(p,'리시브');
    plan[t]=!p.human&&Math.random()<TM[t].s.quick?'quick':'open';}
  else if(type==='set'){let quick=false;
    if(p.human)quick=!!o.fwd;else if(q.human)quick=q.qCall||(!q.ground&&Math.abs(q.x)<3.2);else quick=plan[t]==='quick'&&Math.abs(q.x)<2.8;
    const near=Math.abs(q.x)<=QUICK_NEAR; // 치는 사람이 네트에 붙어 있어야 속공
    if(quick&&!near&&(p.human||q.human))say((q.human?q.name+josa(q.name,'이','가'):'짝꿍이')+' 네트에서 멀어서 오픈 토스!',1.2);
    if(quick&&near){if(q.ground){q.vy=q.jv;q.ground=false;q.block=false;}
      const T=Math.max(.22,q.vy/PG),yA=q.y+q.vy*q.vy/(2*PG);v=direct(q.x+q.side*.1,q.z,yA+2.2+q.tall,T);ball.tgtY=yA+2.2+q.tall;ball.quick=true;lab(p,'⚡ 속공!');if(q.human)q.qWait=true;}
    else{const hy=spikeH(q);v=lob(p.side*1.4+rnd(-err,err)*.3,clamp(q.z,-3.1,3.1)+rnd(-err,err)*.3,hy,6.2);ball.tgtY=hy;lab(p,'🙌 오픈 토스');}}
  else if(type==='over'){v=overLob(dir*clamp(rnd(2.5,7)+rnd(-err,err),1.8,7.6),rnd(-3.3,3.3),Math.max(ball.y+1.5,5.2));ball.tgtY=1.2;lab(p,'넘기기');}
  else if(p.human&&o.fwd){type='tip';const xt=dir*rnd(.6,1.3),zt=clamp(ball.z+(o.rt||0)*2.5,-3.4,3.4);let T=Math.max(.7,Math.hypot(xt-ball.x,zt-ball.z)/2.4); // 페인트: 네트 바로 너머로 짧고 약하게 밀어 넣기
    for(let k=0;k<12;k++){v=direct(xt,zt,0,T);if(clears(ball.x,ball.y,v[0],v[2]))break;T*=1.1;}ball.tgtY=1.2;lab(p,'🤏 페인트');sfx(560,.08,'triangle',.25);}
  else{let xt=dir*rnd(2.5,7.2)+rnd(-err,err),zt=rnd(-3.4,3.4);const bl=P.find(o=>o.team!==t&&o.pos==='front');
    if(p.human){zt=Math.abs(o.rt||0)>.4?Math.sign(o.rt)*rnd(2.6,3.6):rnd(-1.4,1.4);xt=o.back?dir*rnd(6,7.5):dir*rnd(3.5,6.5);} // 방향키 쪽으로 때리기 (↓ = 깊게)
    else if(bl&&Math.abs(zt-bl.z)<1.4&&Math.random()<.6)zt=clamp(bl.z+(bl.z>0?-2.4:2.4),-3.5,3.5); // 컴퓨터는 블로커를 피해 때리기
    xt=dir*clamp(Math.abs(xt),1.8,7.6);zt=clamp(zt,-3.7,3.7);sup=p.gauge>=1;if(sup)p.gauge=0; // 게이지가 가득 차면 슈퍼 스파이크
    v=spikeV(xt,zt,SPIKE*p.pow**BAL.powSpike*(sup?BAL.superPow:1));ball.tgtY=1.2;
    if(sup){lab(p,'🌟 슈퍼 스파이크!');say((p.human?p.name+' ':'')+'🌟 슈퍼 스파이크!',1);fx.push({k:'super',x:ball.x,z:ball.z,y:ball.y,t:.6,c:'#ffd23f'});sfx(90,.35,'sawtooth',.3);}
    else{lab(p,p.pow>1.2?'🔥 스파이크!':'💥 스파이크!');say((p.human?p.name+' ':'')+'스파이크!',.7);}
    sfx(160,.18,'sawtooth',.25);fx.push({k:'slash',x:ball.x,z:ball.z,y:ball.y,t:.35,c:TM[t].c});shake=(sup?.32:.15)*p.pow;}
  ball.spike=type==='spike'?p.pow*(1+Math.max(0,ball.y-4.6)*BAL.hDig)*(sup?BAL.superDig:1)*(wasQuick?BAL.quickDig:1):0;ball.super=sup;ball.byBlock=false;[ball.vx,ball.vz,ball.vy]=v;ball.last=p;ball.lastTeam=t;ball.noHit=.22;ball.blocked=false;p.pose=type==='tip'?'set':type;p.poseT=type==='spike'?.45:.4;for(const o2 of P)if(o2.team===t)o2.qCall=false;p.qWait=false;
  if(type==='tip'){ball.blocked=true;} // 페인트는 블로커 손을 살짝 넘기거나 비껴가서 블로킹에 걸리지 않는다
  else if(type==='set'){sfx(700,.08,'triangle',.25);fx.push({k:'spark',x:ball.x,z:ball.z,y:ball.y,t:.4,c:'#fff7a0'});}
  else if(type!=='spike'){sfx(470,.08,'triangle',.25);burst(p.x,p.z,.1,'#f0d28a',6);}
  assignResp(p);}
function canReach(p,extra){if(ball.x*p.side<-.25)return false;const top=p.y+2.6+p.tall+(p.ground?0:.4),cy=clamp(ball.y,p.y+.2,top);
  return Math.hypot(ball.x-p.x,ball.z-p.z,ball.y-cy)<REACH+BR+extra+p.tall*.45;} // 키가 크면 손이 더 멀리 닿는다
function doServe(p,o){o=o||{};const dir=-p.side,strong=p.pow>1.2,jump=!p.ground;ball.held=false;touches=[0,0];ball.lastTeam=p.team;ball.last=p;ball.noHit=.3;ball.blocked=true;ball.quick=false;ball.super=false;ball.byBlock=false;
  const zt=p.human&&Math.abs(o.rt||0)>.4?Math.sign(o.rt)*rnd(2.4,3.4):rnd(-3.2,3.2);
  if(jump){[ball.vx,ball.vz,ball.vy]=spikeV(dir*rnd(5,7.4),zt,SPIKE*.92*p.pow**BAL.powSpike);lab(p,'💥 점프 서브!');ball.spike=p.pow*.8;fx.push({k:'slash',x:ball.x,z:ball.z,y:ball.y,t:.35,c:TM[p.team].c});shake=.1;} // 점프 서브: 세고 낮게
  else{ball.spike=strong?BAL.strongServe:0;[ball.vx,ball.vz,ball.vy]=overLob(dir*rnd(3,6.8),zt,strong?BAL.strongArc:6.2);lab(p,strong?'🔥 강서브!':'서브');}
  ball.tgtY=1.2;p.pose='spike';p.poseT=.35;
  state='rally';msgT=0;sfx(strong?260:520,.12,'triangle',.3);assignResp(null);}
const blockSit=p=>ball.x*p.side<0&&Math.abs(p.x)<2.8&&ball.lastTeam!==p.team;
function blockJump(p){p.vy=p.jv*.92;p.ground=false;p.block=true;lab(p,'🧱 블로킹!');sfx(260,.06,'sine',.15);}

// ---------- 득점·서브 ----------
function point(win,why){if(state!=='rally')return;score[win]++;state='point';stT=1.9;$('s0').textContent=score[0];$('s1').textContent=score[1];
  say((why?why+' ':'')+TM[win].s.e+' '+TM[win].s.n+' 득점!',1.8);sfx(880,.12,'square',.2);setTimeout(()=>sfx(660,.2,'square',.2),130);
  serveTeam=win;for(const p of P)p.pos=p.pos==='front'?'back':'front';} // 한 점마다 짝꿍끼리 앞·뒤 바꾸기
function land(){const out=Math.abs(ball.x)>CT+.1||Math.abs(ball.z)>CW+.1;burst(ball.x,ball.z,0,'#f0d28a',14);
  point(out?(ball.lastTeam>=0?1-ball.lastTeam:(ball.x<0?1:0)):(ball.x<0?1:0),out?'아웃!':'');}
function newServe(){for(const p of P){const h=homeOf(p);p.x=h.x;p.z=h.z;p.y=0;p.vy=0;p.ground=true;p.block=false;p.act=0;p.pose=null;}
  server=P.find(p=>p.team===serveTeam&&p.pos==='back');server.x=server.side*8.7;
  ball.held=true;ball.resp=null;ball.vx=ball.vz=ball.vy=0;ball.quick=false;touches=[0,0];state='serve';stT=1.3;
  server.ai.jumpServe=!server.human&&Math.random()<LV[cfg.lv].js*(server.pow>1.2||server.jv>JV*1.1?BAL.jsBonus:1);server.ai.jumped=false;
  if(server.human)say(server.name+' 서브! 치기 = 서브 · 점프 후 치기 = 점프 서브',2.6);}
// 경기 화면으로 (점수판·학교 이름). 방에 들어온 기기도 같이 쓴다
function matchUI(){$('s0').textContent=score[0];$('s1').textContent=score[1];$('goal').textContent=cfg.target+'점';
  for(const t of[0,1]){$('n'+t).textContent=TM[t].s.e+TM[t].s.n;$('s'+t).style.background=TM[t].c;}
  ['menu','endOv','pauseOv'].forEach(id=>$(id).classList.add('hide'));$('hud').classList.remove('hide');$('pauseBtn').classList.remove('hide');paused=false;audio();}
function startMatch(){if(ONL.role==='client')return;makePlayers(ONL.role==='host'?roomRoster():null);score=[0,0];serveTeam=0;matchUI();newServe();touchUI();resize();
  if(ONL.role==='host')netStart();} // 방장: 들어온 기기에 경기 시작을 알린다
function endMatch(){state='end';const w=score[0]>score[1]?0:1,hs=P.filter(p=>p.human&&p.team===w);
  $('endTitle').textContent=TM[w].s.e+' '+TM[w].s.n+' 우승!';$('endTitle').style.color=TM[w].c;
  $('endSub').textContent=score[0]+' : '+score[1]+(hs.length?' · '+hs.map(p=>p.name).join(', ')+' 최고!':' · 다음엔 이길 수 있어요!');
  $('againBtn').classList.toggle('hide',ONL.role==='client');$('homeBtn').textContent=ONL.role==='host'?'방으로 돌아가기':ONL.role==='client'?'방 나가기':'처음으로';
  $('endOv').classList.remove('hide');touchUI();}
