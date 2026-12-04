// config.js — 공통 도우미, 상수, 학교 능력치, 컴퓨터 실력 표, 설정(bv4.cfg) 불러오기·저장
const $=id=>document.getElementById(id);
// ---------- 좌표: x = 코트 길이(아래 팀 x<0, 위 팀 x>0), z = 코트 폭(화면 좌우), y = 높이 ----------
const G=12,PG=20,JV=8.4,NET=2.4,CT=8,CW=4,BR=.3,HSPD=6,SPIKE=14.5,REACH=.8;
// 학교: 속도·점프·키·파워·속공 성향·블로킹
const SCH=[
 {n:'번개고',e:'⚡',c:'#ffb400',d:'#1f2a5a',hair:'#2a1a10',trait:'빠른 발 · 속공 특기',spd:1.22,jump:1,tall:0,pow:1,quick:.6,block:1},
 {n:'거목고',e:'🌲',c:'#2e9e5b',d:'#123d24',hair:'#3a2a1a',trait:'큰 키 · 철벽 블로킹',spd:.96,jump:.96,tall:.45,pow:1.05,quick:.25,block:1.6},
 {n:'날개고',e:'🪽',c:'#4fb8ff',d:'#1d3f7a',hair:'#1a1a1a',trait:'높은 점프 · 공중전',spd:1.06,jump:1.18,tall:.1,pow:1.05,quick:.35,block:1.15},
 {n:'불꽃고',e:'🔥',c:'#ff4d2e',d:'#4a0f0a',hair:'#1a0f0a',trait:'대포 스파이크 · 강서브',spd:1,jump:1,tall:.15,pow:1.3,quick:.3,block:1}];
const STAT=[['속도',s=>s.spd/1.25],['점프',s=>s.jump/1.2],['키',s=>(.5+s.tall)/1],['파워',s=>s.pow/1.32]];
const SKIN=['#ffd9b0','#f1c27d','#e0ac69','#c68642'];
const LV={easy:{spd:4.8,err:.8,miss:.06,jump:.65,block:.18,js:.2,dig:.5},normal:{spd:5.7,err:.35,miss:.015,jump:.9,block:.32,js:.45,dig:.38},hard:{spd:6.5,err:.12,miss:0,jump:1,block:.5,js:.7,dig:.3}};
const MODES=[['solo','1P 혼자 연습'],['vs','2P 대결'],['coop','2P 협동'],['team','4P 팀 대 팀']];
const HUMANS={solo:[0],vs:[0,2],coop:[0,1],team:[0,1,2,3]}; // 자리 0·1 = 아래 팀, 2·3 = 위 팀
const INPUTS=[['arrows','⌨ 방향키·터치'],['wasd','⌨ WASD'],['mb','🎮 마이크로비트']];
// 균형 조절 값 — 컴퓨터끼리 경기를 학교 조합·실력마다 돌려 맞춤 (괄호 안은 처음 값)
const BAL={
  ownMiss:0,    // 우리 팀 공(토스·공격)을 컴퓨터가 그냥 놓치는 비율 배수 (처음 1 → 0: 우리 팀 공은 안 놓침)
  powDig:.2,    // 파워가 '받기 어려움'에 주는 영향 (처음 1 → .4 → .2)
  powSpike:.25, // 파워가 스파이크 속도에 주는 영향 (처음 1 → .7 → .25: 불꽃고가 너무 셌음)
  stuff:.3,     // 블로킹에 맞은 공이 상대 코트로 세게 꽂힐 확률 (× 학교 블로킹 값, 처음 0 = 꽂히는 블로킹 없음)
  stuffHit:1,   // 꽂힌 블로킹 공을 컴퓨터가 못 받는 정도 (센 스파이크와 같은 계산)
  strongServe:0, // 강서브(파워 큰 학교의 일반 서브)를 받기 어려운 정도 (처음 .4)
  strongArc:5.4, // 강서브 꼭대기 높이(m). 낮을수록 빨리 날아와 받기 어렵다 (일반 서브 6.2)
  jsBonus:1,    // 파워·점프 좋은 학교가 점프 서브를 더 자주 하는 배수 (처음 1.4)
  hDig:.3,      // 높은 타점(4.6 위로 1당)이 받기 어려움에 더하는 비율 (공중전, 처음 0)
  quickDig:1.6, // 속공 스파이크를 받기 어려운 배수 (속공 특기 번개고에 유리, 처음 1)
  superTime:45, // 슈퍼 스파이크 게이지가 가득 차는 시간(초, 경기 중에만 참)
  superPow:1.22,// 슈퍼 스파이크 속도 배수
  superDig:1.5};// 슈퍼 스파이크를 받기 어려운 배수
const QUICK_NEAR=2.0; // 속공 구역: 치는 사람이 네트에서 이 거리(m) 안에 있어야 속공 토스. 멀면 오픈 토스
const HOME={front:{x:2.1,z:-.9},back:{x:5.8,z:1}};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a);
// 캐릭터 꾸미기: 장신구 (유니폼 색은 학교 색 그대로)
const ACC=[['glasses','🕶 선글라스'],['necklace','📿 목걸이'],['bracelet','💫 팔찌'],['band','🎀 머리띠']];
const NAME_MAX=6;
const cleanName=v=>String(v==null?'':v).replace(/\s+/g,' ').trim().slice(0,NAME_MAX);
// 받침 있으면 a(이·은·을), 없으면 b(가·는·를). 숫자·영어 끝도 읽는 소리로 판단
const josa=(w,a,b)=>{const ch=String(w).slice(-1),c=ch.charCodeAt(0);if(c>=0xAC00&&c<=0xD7A3)return (c-0xAC00)%28?a:b;
  if(/[0136789]/.test(ch))return a;if(/[lmnrLMNR]/.test(ch))return a;return b;};
const cfg={mode:'vs',target:11,lv:'normal',assist:true,sch:[0,3],inp:{1:'arrows',2:'wasd',3:'mb',4:'mb'},flip:{},names:{},acc:{},play:'local'};
try{const s=JSON.parse(localStorage.getItem('bv4.cfg')||'null');if(s){if(HUMANS[s.mode])cfg.mode=s.mode;if([7,11,15].includes(s.target))cfg.target=s.target;if(LV[s.lv])cfg.lv=s.lv;cfg.assist=s.assist!==false;
  if(Array.isArray(s.sch))cfg.sch=s.sch.map(v=>clamp(v|0,0,3));if(s.inp)for(const k of[1,2,3,4])if(INPUTS.some(o=>o[0]===s.inp[k]))cfg.inp[k]=s.inp[k];if(s.flip)cfg.flip=s.flip;if(['local','host','join'].includes(s.play))cfg.play=s.play;
  for(const k of[1,2,3,4]){if(s.names&&typeof s.names[k]==='string')cfg.names[k]=cleanName(s.names[k]);
    if(s.acc&&s.acc[k]&&typeof s.acc[k]==='object'){cfg.acc[k]={};for(const [a] of ACC)cfg.acc[k][a]=!!s.acc[k][a];}}}}catch(_){}
const save=()=>{try{localStorage.setItem('bv4.cfg',JSON.stringify(cfg));}catch(_){}};
