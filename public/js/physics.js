// physics.js — 공 상태, 공 궤적 계산(lob, direct, spikeV, overLob), 블로킹·네트·바닥 판정
const ball={x:0,z:0,y:3,vx:0,vz:0,vy:0,rot:0,last:null,lastTeam:-1,noHit:0,resp:null,respTeam:-1,tgtY:1.2,held:true,blocked:false,quick:false};
// ---------- 공 궤적 ----------
function tAt(yt){const d=ball.vy*ball.vy+2*G*(ball.y-yt);return d<0?-1:(ball.vy+Math.sqrt(d))/G;}
function at(yt){const t=tAt(yt);return t<0?null:{x:ball.x+ball.vx*t,z:ball.z+ball.vz*t,t};}
function clears(x0,y0,vx,vy){if(vx===0||(0-x0)/vx<=0)return true;const t=(0-x0)/vx;return y0+vy*t-.5*G*t*t>NET+BR+.15;}
function lob(xt,zt,yt,H){const x0=ball.x,z0=ball.z,y0=ball.y;H=Math.max(H,y0+.4,yt+.4);const vy=Math.sqrt(2*G*(H-y0)),T=vy/G+Math.sqrt(2*(H-yt)/G);return [(xt-x0)/T,(zt-z0)/T,vy];}
function direct(xt,zt,yt,T){return [(xt-ball.x)/T,(zt-ball.z)/T,(yt-ball.y+.5*G*T*T)/T];}
function overLob(xt,zt,H){let v;for(let k=0;k<12;k++){v=lob(xt,zt,0,H);if(clears(ball.x,ball.y,v[0],v[2]))break;H+=.5;}return v;}
function spikeV(xt,zt,sp){let T=Math.hypot(xt-ball.x,zt-ball.z,ball.y)/sp,v;for(let k=0;k<14;k++){v=direct(xt,zt,0,T);if(clears(ball.x,ball.y,v[0],v[2]))break;T*=1.12;}return v;}
function checkBlock(){if(ball.blocked)return;for(const p of P){if(!p.block||p.ground)continue;const wide=.65*TM[p.team].s.block**.6+p.tall*.3;
  if(ball.vx*p.side>0&&Math.abs(ball.x-p.x)<.6+BR&&Math.abs(ball.z-p.z)<wide&&ball.y>p.y+1.9&&ball.y<p.y+3.2+p.tall){
    const stuff=Math.random()<BAL.stuff*TM[p.team].s.block; // 꽂히는 블로킹: 공이 상대 코트 바닥으로 세게 / 아니면 살짝 튀어 오름
    ball.blocked=true;ball.x=p.x-p.side*.7;ball.vx=-ball.vx*(stuff?.35:.3);ball.vz*=.4;ball.vy=stuff?-rnd(2.5,4.5):Math.max(2,-ball.vy*.2);ball.lastTeam=p.team;ball.last=p;ball.byBlock=true;ball.super=false;touches=[0,0];ball.noHit=.3;ball.quick=false;ball.spike=stuff?BAL.stuffHit:0;
    say((p.human?p.name+' ':'')+'블로킹 성공!',1);sfx(120,.2,'square',.25);burst(ball.x,ball.z,ball.y,'#ffffff',14);shake=.12;assignResp(null);return;}}}
function ballStep(dt,scoring){const px=ball.x;ball.noHit-=dt;ball.vy-=G*dt;ball.x+=ball.vx*dt;ball.z+=ball.vz*dt;ball.y+=ball.vy*dt;ball.rot+=(Math.abs(ball.vx)+Math.abs(ball.vz))*dt*1.5;
  if(scoring)checkBlock();
  if(px!==0&&Math.sign(px)!==Math.sign(ball.x)&&ball.y>0&&Math.abs(ball.z)<CW+.6){if(ball.y<NET+BR*.5){ball.x=Math.sign(px)*BR;ball.vx*=-.3;ball.vy*=.5;sfx(140,.12,'sine',.25);}if(scoring)assignResp(null);}
  if(ball.y<=BR){if(scoring){ball.y=BR;land();}else{ball.y=BR;ball.vy=Math.abs(ball.vy)>1?-ball.vy*.4:0;ball.vx*=.6;ball.vz*=.6;}}}
