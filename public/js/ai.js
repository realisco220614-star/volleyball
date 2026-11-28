// ai.js — 컴퓨터 선수 판단
// ---------- 컴퓨터 선수 ----------
function aiTarget(p,dt){const q=partnerOf(p),h=homeOf(p),mine=ball.respTeam===p.team;
  if(ball.resp===p&&!p.ai.leave){const L=at(p.ai.noJump&&ball.tgtY>3?2.2+p.tall:ball.tgtY);if(L){ // 점프 안 할 때는 땅에서 손이 닿는 높이로 내려오는 곳에 선다
      if(p.ground&&ball.tgtY>3&&!ball.quick&&!p.ai.noJump){const t=tAt(ball.tgtY);if(ball.vy<1.5&&t>0&&t<p.jv/PG+.02&&Math.hypot(ball.x-p.x,ball.z-p.z)<1.7)p.want.jump=true;}
      return {x:L.x,z:L.z};}}
  if(mine&&ball.resp===q&&ball.lastTeam===p.team&&touches[p.team]===1){const L=at(1.2)||{z:0}; // 짝꿍이 토스할 차례: 속공 자리 또는 오픈 공격 준비 자리
    return plan[p.team]==='quick'?{x:p.side*1.1,z:clamp(L.z+(L.z>0?-1.5:1.5),-3.3,3.3)}:{x:p.side*3.4,z:L.z>0?-2.6:2.6};}
  if(mine&&ball.resp===q&&touches[p.team]===0){const L=at(1.2);if(L)return {x:p.side*1.8,z:clamp(L.z*.5,-2.5,2.5)};} // 짝꿍이 리시브 → 토스 자리로
  if(!mine&&ball.lastTeam!==p.team&&ball.tgtY>3&&p.pos==='front'){const L=at(ball.tgtY);if(L){ // 상대 토스 → 네트 앞 블로킹
      const att=ball.resp;if(att&&!att.ground&&p.ai.willBlock&&p.ground&&Math.abs(p.x)<1.4&&(p.ai.react-=dt)<=0)p.want.jump=true;
      return {x:p.side*.6,z:clamp(L.z,-3.6,3.6)};}}
  return h;}
function aiWantHit(p){if(p.ai.miss)return false;if(ball.resp&&ball.resp!==p&&ball.resp.team===p.team)return false;return !p.ground||ball.y<2.7||ball.vy<0;}
