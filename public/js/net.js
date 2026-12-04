// net.js — 방 만들기·들어가기: 서로 다른 기기(휴대폰·태블릿·컴퓨터)끼리 2:2 (블록 배드민턴과 같은 방식)
// 서버 없이 기기끼리 바로 잇는다 (WebRTC, PeerJS). 처음 만날 때만 PeerJS 공개 연결 도우미(0.peerjs.com)를 거친다.
// 방 번호 4자리 = 방장 기기 이름. 방장 기기가 경기를 모두 계산하고(공·판정·빈자리 컴퓨터 선수),
// 들어온 기기는 움직임·치기·점프만 보내고, 1초에 30번 받는 경기 상태를 부드럽게 이어 그린다.
// 기기마다 사람 선수는 한 명. 그 기기에서 키보드·터치·마이크로비트 중 하나로 조작한다.
// 시험용: 주소에 ?net=local 을 붙이면 같은 브라우저의 탭끼리 BroadcastChannel 로 잇는다 (&lag=밀리초 로 늦게 보내기)
const ONL={role:null,peer:null,busy:false,code:'',members:[],host:null,seat:-1,sfxQ:[],snapT:0,mv:[0,0],mvT:0,ip:null,rxT:0};
const ROOM_PRE='blockvb-room-',NET_LOCAL=/[?&]net=local\b/.test(location.search),NET_LAG=+((location.search.match(/[?&]lag=(\d+)/)||[])[1]||0);
const SEAT_ORDER=[0,2,1,3]; // 들어오는 순서대로 자리: 방장(아래 팀) → 위 팀 → 아래 팀 → 위 팀
const myName=d=>cfg.names[1]||d;
const myAcc=()=>{const a={};for(const [k] of ACC)a[k]=!!(cfg.acc[1]&&cfg.acc[1][k]);return a;};
const cleanAcc=o=>{const a={};for(const [k] of ACC)a[k]=!!(o&&o[k]);return a;};
const meP=()=>P.find(p=>p.me);
// ---------- 같은 브라우저 탭끼리 (시험용, PeerJS 와 같은 모양) ----------
class LocalConn{constructor(pp,peer,cid){this.pp=pp;this.peer=peer;this.cid=cid;this.h={};this.open=false;}
  on(e,f){(this.h[e]=this.h[e]||[]).push(f);return this;} emit(e,...a){(this.h[e]||[]).forEach(f=>f(...a));}
  send(d){if(this.open)this.pp.post({k:'data',to:this.peer,cid:this.cid,d:JSON.parse(JSON.stringify(d))});}
  close(){if(!this.open)return;this.open=false;this.pp.post({k:'close',to:this.peer,cid:this.cid});delete this.pp.conns[this.cid];setTimeout(()=>this.emit('close'),0);}}
class LocalPeer{constructor(id){this.id=id||'p'+Math.random().toString(36).slice(2,9);this.nonce=Math.random().toString(36).slice(2);this.h={};this.conns={};this.dead=false;
    this.bc=new BroadcastChannel('vbnet');this.bc.onmessage=e=>this.got(e.data);this.post({k:'who',to:this.id,n:this.nonce});
    setTimeout(()=>{if(!this.dead)this.emit('open',this.id);},150);}
  on(e,f){(this.h[e]=this.h[e]||[]).push(f);return this;} emit(e,...a){(this.h[e]||[]).forEach(f=>f(...a));}
  post(m){m.from=this.id;const go=()=>{try{this.bc.postMessage(m);}catch(_){}};NET_LAG?setTimeout(go,NET_LAG):go();}
  got(m){if(this.dead)return;
    if(m.k==='who'){if(m.to===this.id&&m.n!==this.nonce)this.post({k:'taken',to:m.n});return;}
    if(m.k==='taken'){if(m.to===this.nonce){this.dead=true;this.emit('error',{type:'unavailable-id'});}return;}
    if(m.to!==this.id)return;let c=this.conns[m.cid];
    if(m.k==='conn'){c=new LocalConn(this,m.from,m.cid);this.conns[m.cid]=c;c.open=true;this.emit('connection',c);this.post({k:'ack',to:m.from,cid:m.cid});setTimeout(()=>c.emit('open'),0);}
    else if(!c)return;else if(m.k==='ack'){c.open=true;clearTimeout(c.tm);c.emit('open');}
    else if(m.k==='data'){if(c.open)c.emit('data',m.d);}
    else if(m.k==='close'){c.open=false;delete this.conns[m.cid];c.emit('close');}}
  connect(to){const cid=Math.random().toString(36).slice(2),c=new LocalConn(this,to,cid);this.conns[cid]=c;this.post({k:'conn',to,cid});
    c.tm=setTimeout(()=>{if(!c.open){delete this.conns[cid];this.emit('error',{type:'peer-unavailable'});}},2500);return c;}
  destroy(){if(this.dead)return;for(const c of Object.values(this.conns))c.close();this.dead=true;this.destroyed=true;setTimeout(()=>this.bc.close(),300);}}
// PeerJS 는 방을 만들거나 들어갈 때만 불러온다 (게임 폴더의 파일 → 안 되면 CDN)
let peerLib=null;
function loadPeer(){if(NET_LOCAL)return Promise.resolve(LocalPeer);if(window.Peer)return Promise.resolve(window.Peer);
  return peerLib=peerLib||new Promise((ok,no)=>{const add=(src,next)=>{const s=document.createElement('script');s.src=src;s.onload=()=>window.Peer?ok(window.Peer):next();s.onerror=next;document.head.appendChild(s);};
    add('js/vendor/peerjs.min.js',()=>add('https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js',()=>{peerLib=null;no(new Error('peerjs'));}));});}
function netReset(){const pr=ONL.peer;ONL.peer=null;try{pr&&pr.destroy();}catch(_){}
  Object.assign(ONL,{role:null,busy:false,code:'',members:[],host:null,seat:-1,sfxQ:[],ip:null});}
function netErr(e){const t=e&&e.type,m=t==='peer-unavailable'?'그 번호의 방이 없어요. 방 번호를 다시 확인해 주세요.'
  :t==='browser-incompatible'?'이 브라우저는 방 놀이가 안 돼요. 크롬·사파리·엣지 최신판으로 열어 주세요.'
  :t==='timeout'?'방에 닿지 않아요. 두 기기 모두 인터넷이 되는지 확인해 주세요. (학교·회사 인터넷은 기기끼리 잇기를 막을 수도 있어요)'
  :t==='lib'?'방 놀이 프로그램을 불러오지 못했어요. 인터넷을 확인해 주세요.'
  :'연결 도우미 서버에 닿지 않아요. 인터넷을 확인해 주세요. (학교 인터넷이 막을 수도 있어요)';
  netReset();if(state!=='menu')home();menuUI();note(m);}
function netLost(m){netReset();home();note(m);}
addEventListener('pagehide',()=>{try{ONL.peer&&ONL.peer.destroy();}catch(_){}});
const R3=v=>typeof v==='number'?Math.round(v*1000)/1000:v;
const rObj=o=>{if(!o||typeof o!=='object')return o;const r={};for(const k in o){const v=o[k];if(typeof v!=='object'||v===null)r[k]=R3(v);}return r;};

// ================= 방장 기기 =================
async function hostRoom(){netReset();ONL.busy=true;menuUI();note('방을 만드는 중…');let Lib;
  try{Lib=await loadPeer();}catch(_){return netErr({type:'lib'});}
  const tryCode=n=>{const code=String(1000+Math.floor(Math.random()*9000)),pr=new Lib(ROOM_PRE+code,{debug:0});ONL.peer=pr;
    pr.on('open',()=>{if(ONL.peer!==pr)return;ONL.role='host';ONL.busy=false;ONL.code=code;ONL.members=[{me:true,name:myName('방장'),acc:myAcc(),seat:0}];note('');menuUI();$('roomBox').scrollIntoView({block:'start'});});
    pr.on('error',e=>{if(ONL.peer!==pr)return;if(e.type==='unavailable-id'&&n<6){try{pr.destroy();}catch(_){}tryCode(n+1);return;}
      if(ONL.role==='host'&&(e.type==='peer-unavailable'||e.type==='webrtc'))return;netErr(e);});
    pr.on('connection',c=>{c.on('data',d=>hostData(c,d));c.on('close',()=>hostDrop(c));c.on('error',()=>hostDrop(c));});
    pr.on('disconnected',()=>{if(ONL.peer===pr&&!pr.destroyed)try{pr.reconnect();}catch(_){}});}; // 도우미 서버와 끊겨도 이어진 기기는 계속된다. 새 기기가 들어올 수 있게 다시 잇는다
  tryCode(0);}
function freeSeat(){for(const s of SEAT_ORDER)if(!ONL.members.some(m=>m.seat===s))return s;return null;}
function uniqName(nm,skip){if(!ONL.members.some(m=>m!==skip&&m.name===nm))return nm;for(let k=2;;k++)if(!ONL.members.some(m=>m!==skip&&m.name===nm+k))return nm+k;} // 이름이 같으면 번호를 붙인다
function hostData(c,d){if(!d||typeof d!=='object')return;
  if(d.t==='hello'){if(ONL.members.some(m=>m.conn===c))return;const no=why=>{c.send({t:'no',why});setTimeout(()=>{try{c.close();}catch(_){}},600);};
    if(state!=='menu')return no('busy');const seat=freeSeat();if(seat==null)return no('full');
    ONL.members.push({conn:c,name:uniqName(cleanName(d.name)||'친구'),acc:cleanAcc(d.acc),seat,assist:d.assist!==false});lobbySend();menuUI();sfx(660,.12,'triangle',.2);return;}
  const m=ONL.members.find(m=>m.conn===c);if(!m)return;const p=P.find(p=>p.conn===c&&p.human);
  if(d.t==='as'){m.assist=!!d.v;if(p)p.assist=m.assist;return;}
  if(d.t==='prof'){if(state!=='menu')return;m.name=uniqName(cleanName(d.name)||'친구',m);m.acc=cleanAcc(d.acc);lobbySend();menuUI();return;} // 방에서 이름·꾸미기를 바꿨을 때
  if(!p)return;
  if(d.t==='mv')p.netMv=[clamp(+d.u||0,-1,1),clamp(+d.r||0,-1,1)];
  else if(d.t==='k'&&playing()&&(d.w==='hit'||d.w==='jump'))p.want[d.w]=true;}
// 나간 기기: 경기 중이면 그 자리를 컴퓨터가 이어서 맡는다
function hostDrop(c){const i=ONL.members.findIndex(m=>m.conn===c);if(i<0)return;const m=ONL.members.splice(i,1)[0],p=P.find(p=>p.conn===c);
  if(p&&state!=='menu'){Object.assign(p,{human:false,conn:null,name:'컴퓨터',bname:'',acc:{},netMv:null,ai:{}});say(m.name+' 나갔어요 · 컴퓨터가 대신해요',2.2);}
  lobbySend();menuUI();}
// 다른 사람 자리 바꾸기 (방장이 이름을 누르면 다음 빈자리로)
function cycleSeat(m){const i=SEAT_ORDER.indexOf(m.seat);for(let k=1;k<4;k++){const s=SEAT_ORDER[(i+k)%4];if(!ONL.members.some(o=>o.seat===s)){m.seat=s;break;}}lobbySend();menuUI();}
const netCfg=()=>({sch:cfg.sch.slice(),target:cfg.target,lv:cfg.lv});
// 방 자리표 보내기. 경기 중에는 보내지 않는다 (받은 기기가 자리표로 돌아가 버린다)
function lobbySend(){if(ONL.role!=='host'||state!=='menu')return;const mem=ONL.members.map(m=>({name:m.name,seat:m.seat,acc:m.acc}));
  for(const m of ONL.members)if(m.conn&&m.conn.open)m.conn.send({t:'lobby',cfg:netCfg(),mem,you:m.seat});}
// 방장의 이름·꾸미기가 바뀌면 방에 알린다 / 들어온 기기는 방장에게 보낸다
function profChanged(){if(ONL.role==='host'){const me=ONL.members.find(m=>m.me);if(me){me.name=uniqName(myName('방장'),me);me.acc=myAcc();}lobbySend();menuUI();}
  else if(ONL.role==='client')netSend({t:'prof',name:cfg.names[1]||'',acc:myAcc()});}
// 경기에 쓸 자리표: 방에 있는 사람마다 한 자리 (나머지는 컴퓨터)
const roomRoster=()=>ONL.members.map(m=>({seat:m.seat,name:m.name,acc:m.acc,me:!!m.me,conn:m.conn||null,assist:m.me?cfg.assist:m.assist}));
function netStart(){ONL.snapT=0;ONL.sfxQ.length=0;const ros=P.map(p=>({name:p.name,bname:p.bname,acc:p.acc,jersey:p.jersey,human:p.human}));
  for(const m of ONL.members)if(m.conn&&m.conn.open)m.conn.send({t:'start',cfg:netCfg(),ros,you:m.seat});}
const SNAP_P=['x','z','y','vy','ground','block','act','pose','poseT','label','labelT','anim','gauge','qCall','qWait','pos','human','name','bname','stun','fwd','back','rt'];
const SNAP_B=['x','y','z','vx','vy','vz','rot','lastTeam','held','super','quick','tgtY','respTeam','byBlock','blocked'];
function snapP(p){const o={};for(const k of SNAP_P)o[k]=R3(p[k]);return o;}
// 1초에 30번(경기가 끝나면 4번) 경기 상태를 보낸다
function netHostFrame(now){if(!(playing()||state==='end')||!P.length){ONL.sfxQ.length=0;return;}
  if(now-ONL.snapT<(state==='end'?250:33))return;ONL.snapT=now;const q=ONL.sfxQ.splice(0);
  const b={};for(const k of SNAP_B)b[k]=R3(ball[k]);b.rs=P.indexOf(ball.resp);b.ls=P.indexOf(ball.last);
  const snap={t:'s',st:state,sc:score,sv:P.indexOf(server),stT:R3(stT),tc:touches,msg,msgT:R3(msgT),shake:R3(shake),
    p:P.map(snapP),b,fx:fx.map(rObj),parts:parts.slice(-40).map(o=>({x:R3(o.x),z:R3(o.z),y:R3(o.y),c:o.c})),sfx:q};
  for(const m of ONL.members){const c=m.conn;if(!c||!c.open)continue;const dc=c.dataChannel;if(dc&&dc.bufferedAmount>2e5)continue; // 늦은 기기에는 쌓이지 않게 건너뛴다
    try{c.send(snap);}catch(_){}}}

// ================= 들어온 기기 =================
async function joinRoom(code){code=String(code||'').replace(/\D/g,'');if(code.length!==4){note('방 번호 4자리를 넣어 주세요.');return;}
  netReset();ONL.busy=true;ONL.code=code;menuUI();note('방에 들어가는 중…');let Lib;
  try{Lib=await loadPeer();}catch(_){return netErr({type:'lib'});}
  const pr=new Lib(undefined,{debug:0});ONL.peer=pr;
  pr.on('error',e=>{if(ONL.peer===pr)netErr(e);});
  pr.on('disconnected',()=>{if(ONL.peer===pr&&!pr.destroyed)try{pr.reconnect();}catch(_){}});
  pr.on('open',()=>{if(ONL.peer!==pr)return;const c=pr.connect(ROOM_PRE+code,{serialization:'json',reliable:true});ONL.host=c;
    const tm=setTimeout(()=>{if(ONL.host===c&&!ONL.role)netErr({type:'timeout'});},15000);
    c.on('open',()=>{c.send({t:'hello',name:myName('친구'),acc:myAcc(),assist:cfg.assist});});
    c.on('data',d=>{clearTimeout(tm);if(ONL.host===c)clientData(d);});
    c.on('close',()=>{if(ONL.host===c)netLost(ONL.role?'방장이 방을 닫았어요.':'방에 들어가지 못했어요.');});});}
function netSend(d){const c=ONL.host;if(c&&c.open)try{c.send(d);}catch(_){}}
function clientData(d){if(!d||typeof d!=='object')return;
  if(d.t==='no'){ONL.host=null;netLost(d.why==='full'?'방이 꽉 찼어요. (4명까지)':'지금 경기 중인 방이에요. 경기가 끝나면 다시 들어와 주세요.');return;}
  if(d.t==='lobby'){const first=!ONL.role;ONL.role='client';ONL.busy=false;Object.assign(cfg,d.cfg);ONL.members=d.mem;ONL.seat=d.you;
    if(state!=='menu')home();else menuUI();if(first){note('');$('roomBox').scrollIntoView({block:'start'});}return;}
  if(d.t==='start'){Object.assign(cfg,d.cfg);ONL.seat=d.you;
    makePlayers(d.ros.map((r,i)=>r.human?{seat:i,name:r.name,acc:r.acc,me:i===d.you}:null).filter(Boolean));
    P.forEach((p,i)=>{p.jersey=d.ros[i].jersey;p.bname=d.ros[i].bname||'';});
    score=[0,0];fx=[];parts=[];state='serve';server=null;ONL.ip=null;ONL.mvT=0;ONL.rxT=0;matchUI();touchUI();resize();return;}
  if(d.t==='s')applySnap(d);}
function applySnap(d){if(!P.length||state==='menu')return;const now=performance.now(),prev=state;state=d.st;
  if(d.sc[0]!==score[0]||d.sc[1]!==score[1]){score=d.sc;$('s0').textContent=score[0];$('s1').textContent=score[1];}
  server=P[d.sv]||null;stT=d.stT;touches=d.tc;msg=d.msg;msgT=d.msgT;shake=d.shake;
  const dur=ONL.rxT?clamp(now-ONL.rxT,15,120):33,list=[];ONL.rxT=now;
  const move=(o,q)=>{const f=[o.x,o.y,o.z],t=[q.x,q.y,q.z];list.push([o,Math.hypot(t[0]-f[0],t[1]-f[1],t[2]-f[2])>2||!ONL.ip?t:f,t]);};
  d.p.forEach((q,i)=>{const p=P[i];if(!p)return;move(p,q);Object.assign(p,q);});
  const {rs,ls,...b}=d.b;move(ball,b);Object.assign(ball,b);ball.resp=P[rs]||null;ball.last=P[ls]||null;
  for(const [o,f] of list){o.x=f[0];o.y=f[1];o.z=f[2];}ONL.ip={t:now,dur,list};
  fx=d.fx;parts=d.parts;for(const a of d.sfx||[])sfx(...a);
  if(state==='end'&&prev!=='end')endMatch();if(state!==prev)touchUI();}
// 매 화면: 받은 두 상태 사이를 이어 그리고, 내 움직임(바뀌었을 때 + 0.2초마다)과 치기·점프를 보낸다
function netClientFrame(now){const ip=ONL.ip;
  if(ip){const a=clamp((now-ip.t)/ip.dur,0,1);for(const [o,f,t] of ip.list){o.x=f[0]+(t[0]-f[0])*a;o.y=f[1]+(t[1]-f[1])*a;o.z=f[2]+(t[2]-f[2])*a;}}
  const me=meP();if(!me)return;
  if(playing()){const mv=humanMove(me);
    if(Math.abs(mv[0]-ONL.mv[0])+Math.abs(mv[1]-ONL.mv[1])>.04||now-ONL.mvT>200){ONL.mv=mv;ONL.mvT=now;netSend({t:'mv',u:Math.round(mv[0]*100)/100,r:Math.round(mv[1]*100)/100});}
    for(const w of['hit','jump'])if(me.want[w])netSend({t:'k',w});} // 키보드·화면 버튼·마이크로비트로 누른 것
  me.want={};}
