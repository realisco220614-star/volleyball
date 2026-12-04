// main.js — 한 걸음(선수·공 움직임)과 게임 반복
// ---------- 한 걸음 ----------
function updP(p,dt){let mx=0,mz=0;const spd=(p.human?HSPD:LV[cfg.lv].spd)*p.spd;
  if(state==='rally'){if(p.human){[mx,mz]=humanMove(p);
      if((p.conn?p.assist:cfg.assist)&&Math.hypot(mx,mz)<.15&&ball.resp===p){const L=at(ball.tgtY);if(L){const dx=L.x-p.x,dz=L.z-p.z,d=Math.hypot(dx,dz);if(d>.1){const k=Math.min(.8,d/.8);mx=dx/d*k;mz=dz/d*k;}}}}
    else{const T=aiTarget(p,dt),dx=T.x-p.x,dz=T.z-p.z,d=Math.hypot(dx,dz);if(d>.08){const k=Math.min(1,d/.35);mx=dx/d*k;mz=dz/d*k;}}}
  else if(state==='serve'&&p!==server){const h=homeOf(p),dx=h.x-p.x,dz=h.z-p.z,d=Math.hypot(dx,dz);if(d>.05){const k=Math.min(.8,d/.5);mx=dx/d*k;mz=dz/d*k;}}
  if(p.stun>0){mx*=.2;mz*=.2;}
  if(!p.ground){mx*=p.block?.15:.45;mz*=p.block?.35:.45;}
  p.fwd=p.human&&mx*(-p.side)>.5;p.back=p.human&&mx*(-p.side)<-.5;p.rt=mz; // 네트 쪽 = 속공·페인트, 좌우 = 때리는 방향
  p.x+=mx*spd*dt;p.z+=mz*spd*dt;p.x=p.side*clamp(p.x*p.side,.45,9.6);p.z=clamp(p.z,-5.4,5.4);p.anim+=dt*Math.hypot(mx,mz)*11;
  if(state==='serve'||state==='rally')p.gauge=Math.min(1,(p.gauge||0)+dt/BAL.superTime); // 슈퍼 스파이크 게이지
  const w=p.want;p.want={};
  if(state==='serve'&&p===server&&stT<1){
    if(p.human){if(w.jump&&p.ground){p.vy=p.jv;p.ground=false;sfx(300,.06,'sine',.15);}if(w.hit){doServe(p,{rt:mz});return;}} // 치기 = 일반 서브, 점프 → 치기 = 점프 서브
    else if(stT<=0&&p.ground&&p.ai.jumpServe&&!p.ai.jumped){p.ai.jumped=true;p.vy=p.jv;p.ground=false;}
    else if(stT<=0&&(!p.ai.jumpServe||(!p.ground&&p.vy<.6))){doServe(p);return;}}
  if(state==='rally'){
    if((w.jump||w.hit)&&p.ground&&blockSit(p))blockJump(p);
    else{const q=partnerOf(p),callable=p.human&&!q.human&&ball.resp===q&&ball.respTeam===p.team&&ball.lastTeam===p.team&&touches[p.team]===1&&Math.abs(p.x)<4.5;
      if(w.jump&&p.ground&&callable){if(!p.qCall){p.qCall=true;lab(p,'⚡ 속공 콜!');sfx(820,.06,'square',.15);}} // 짝꿍 토스 전에 점프 = 속공 콜 (토스와 함께 자동 점프)
      else if(w.jump&&p.ground){p.vy=p.jv;p.ground=false;sfx(300,.06,'sine',.15);}
      if(w.hit)p.act=p.qWait?1.2:p.conn?.55:.35;}} // 다른 기기에서 온 치기는 늦게 도착하니 넉넉하게(.55초) 기다린다
  if(!p.ground){p.vy-=PG*dt;p.y+=p.vy*dt;if(p.y<=0){p.y=0;p.vy=0;p.ground=true;if(p.block)p.stun=.35;p.block=false;p.qWait=false;}} // 블로킹하고 내려오면 0.35초 자세 잡기
  if(p.stun>0)p.stun-=dt;
  p.act=Math.max(0,p.act-dt);p.poseT-=dt;if(p.poseT<=0)p.pose=null;p.labelT-=dt;
  if(state==='rally'&&ball.noHit<=0&&!p.block&&!(p.stun>0)){
    const twice=ball.last===p&&ball.lastTeam===p.team&&!ball.byBlock; // 투터치 금지: 같은 사람이 두 번 연속 못 친다 (블로킹 다음은 괜찮음)
    if(p.human){if(p.act>0&&canReach(p,p.qWait?.6:.4)){p.act=0;if(twice)lab(p,'✋ 짝꿍 차례!');else hit(p,{fwd:p.fwd,back:p.back,rt:p.rt});}}
    else if(!twice&&canReach(p,.15)&&aiWantHit(p))hit(p);}}
function step(dt){msgT=Math.max(0,msgT-dt);shake=Math.max(0,shake-dt);for(const p of P)updP(p,dt);
  if(state==='serve'){ball.x=server.x-server.side*.4;ball.z=server.z+.3;ball.y=server.y+2.9+(server.ground?Math.abs(Math.sin(stT*4))*.15:.5);stT-=dt;if(server.human&&stT<-7)doServe(server);}
  else if(state==='rally')ballStep(dt,true);
  else if(state==='point'){ballStep(dt,false);stT-=dt;if(stT<=0){if(Math.max(score[0],score[1])>=cfg.target)endMatch();else newServe();}}
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t-=dt;q.vy-=G*dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=q.vy*dt;if(q.t<=0||q.y<0)parts.splice(i,1);}
  for(let i=fx.length-1;i>=0;i--){fx[i].t-=dt;if(fx[i].t<=0)fx.splice(i,1);}}
// ---------- 반복 ----------
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  if(ONL.role==='client')netClientFrame(now); // 방에 들어간 기기: 계산은 방장 기기가 하고, 받은 화면을 그린다
  else if((!paused||ONL.role==='host')&&playing()){const n=Math.max(1,Math.ceil(dt*120));for(let i=0;i<n;i++)step(dt/n);} // 방 경기는 멈추지 않는다
  if(ONL.role==='host')netHostFrame(now);
  draw(now/1000);requestAnimationFrame(loop);}
window.__bv={ONL,get state(){return state},get score(){return score},get ball(){return ball},get P(){return P},startMatch,step,cfg,get msg(){return msg}};
requestAnimationFrame(loop);
