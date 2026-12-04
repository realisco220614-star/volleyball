// menu.js — 시작 화면 메뉴(이 기기에서 · 방 만들기 · 방 들어가기, 방 자리표), 멈춤·끝 화면 버튼
// ---------- 메뉴 ----------
function seg(el,opts,get,set){el.innerHTML='';for(const [v,l] of opts){const b=document.createElement('button');b.textContent=l;b.className=get()===v?'on':'';
  b.onclick=()=>{set(v);save();lobbySend();[...el.children].forEach((x,i)=>x.classList.toggle('on',opts[i][0]===get()));};el.appendChild(b);}}
function renderSchools(){for(const t of[0,1]){const el=$('sch'+t);el.innerHTML='';SCH.forEach((s,i)=>{const b=document.createElement('button');b.className='sch'+(cfg.sch[t]===i?' on':'');b.style.background=s.c;
    b.innerHTML='<b></b><span></span>';b.firstChild.textContent=s.e+' '+s.n;if(IMG.emblem[i]){const im=document.createElement('img');im.src=IMG.emblem[i].src;im.alt='';im.className='emb';b.firstChild.textContent=s.n;b.firstChild.prepend(im);}b.lastChild.textContent=s.trait;b.onclick=()=>{cfg.sch[t]=i;save();renderSchools();renderPlayers();lobbySend();menuUI();};el.appendChild(b);});
  const s=SCH[cfg.sch[t]];$('st'+t).innerHTML=STAT.map(([n,f])=>'<span>'+n+'</span><span class="bar"><i style="width:'+Math.round(clamp(f(s),.15,1)*100)+'%;background:'+s.c+'"></i></span>').join('');}}
// 2P 켜기/끄기 → 경기 방식(1P 혼자, 2P 대결, 2P 협동, 4P 팀전)
const p2On=()=>cfg.mode!=='solo';
function modeUI(){seg($('p2Seg'),[[false,'끄기 (1P 혼자)'],[true,'켜기 (2P 함께)'],['four','4P 모두']],()=>cfg.mode==='team'?'four':p2On(),v=>{
    cfg.mode=v==='four'?'team':v?(cfg.p2side==='coop'?'coop':'vs'):'solo';save();modeUI();renderPlayers();});
  seg($('sideSeg'),[['vs','상대 팀 (대결)'],['coop','우리 팀 (협동)']],()=>cfg.mode==='coop'?'coop':'vs',v=>{cfg.p2side=v;cfg.mode=v;save();modeUI();renderPlayers();});
  $('p2SideRow').classList.toggle('hide',!(cfg.mode==='vs'||cfg.mode==='coop'));}
modeUI();
seg($('goalSeg'),[[7,'7점'],[11,'11점'],[15,'15점']],()=>cfg.target,v=>cfg.target=v);
seg($('lvSeg'),[['easy','쉬움'],['normal','보통'],['hard','어려움']],()=>cfg.lv,v=>cfg.lv=v);
seg($('asSeg'),[[true,'켜기 (공 쪽으로 따라가기)'],[false,'끄기']],()=>cfg.assist,v=>{cfg.assist=v;if(ONL.role==='client')netSend({t:'as',v});}); // 도우미는 기기마다 따로
// 놀이: 이 기기에서(1~4명, 마이크로비트) · 방 만들기 · 방 들어가기(기기마다 한 명)
seg($('playSeg'),[['local','🏐 이 기기에서'],['host','🏠 방 만들기'],['join','🚪 방 들어가기']],()=>cfg.play,v=>{cfg.play=v;note('');menuUI();renderPlayers();});
const roomish=()=>cfg.play!=='local'||!!ONL.role; // 방 놀이: 이 기기 선수는 한 명
$('codeIn').oninput=()=>{$('codeIn').value=$('codeIn').value.replace(/\D/g,'').slice(0,4);};
$('codeIn').onkeydown=e=>{if(e.key==='Enter')$('startBtn').click();};
// 방 자리표: 왼쪽 아래 팀, 오른쪽 위 팀. 방장은 이름을 눌러 자리(팀)를 바꿀 수 있다
function renderSeats(){const el=$('seats');el.innerHTML='';const host=ONL.role==='host';
  for(const s of SEAT_ORDER){const team=s<2?0:1,sc=SCH[cfg.sch[team]],m=ONL.members.find(m=>m.seat===s),mine=m&&(host?m.me:s===ONL.seat);
    const row=document.createElement(host&&m?'button':'div');row.className='seat'+(mine?' me':'')+(host&&m?' click':'');
    const tg=document.createElement('span');tg.className='tag';tg.style.background=sc.c;tg.textContent=(team?'⬆ ':'⬇ ')+sc.n;row.appendChild(tg);
    const nm=document.createElement('span');nm.className='pname';nm.textContent=m?(mine?'⭐ ':'🙂 ')+m.name+(mine?' (나)':''):'🤖 컴퓨터';row.appendChild(nm);
    if(host&&m){row.title='눌러서 자리 바꾸기';row.onclick=()=>cycleSeat(m);const ic=document.createElement('span');ic.className='swap';ic.textContent='⇄';row.appendChild(ic);}
    el.appendChild(row);}}
// 지금 고른 놀이와 방 상태에 맞게 메뉴를 보여 준다
function menuUI(){const play=cfg.play,host=ONL.role==='host',cl=ONL.role==='client',room=host||cl,busy=ONL.busy,show=(id,v)=>$(id).classList.toggle('hide',!v);
  show('playRow',!room&&!busy);show('joinRow',play==='join'&&!room);show('localBox',play==='local'&&!room);
  show('setBox',!cl&&play!=='join');show('roomBox',room);show('roomInfo',cl);
  $('lvLab').textContent=play==='local'&&!room?'컴퓨터':'빈자리 컴퓨터';
  if(room){$('roomCode').textContent=ONL.code;
    $('roomTip').textContent=host?'친구에게 방 번호를 알려 주세요! 친구는 "방 들어가기"에서 번호를 넣어요. 이름을 누르면 자리(팀)를 바꿔요. 빈자리는 컴퓨터가 맡아요.':'방장이 경기를 시작하면 바로 시작돼요.';
    renderSeats();}
  if(cl){const a=SCH[cfg.sch[0]],b=SCH[cfg.sch[1]];$('roomInfo').textContent=a.e+a.n+' 대 '+b.e+b.n+' · '+cfg.target+'점 · 빈자리 컴퓨터 '+({easy:'쉬움',normal:'보통',hard:'어려움'})[cfg.lv];}
  renderSchools();
  const b=$('startBtn');let lab=play==='local'?'▶ 경기 시작':play==='host'?(host?'▶ 경기 시작':'🏠 방 만들기'):'🚪 들어가기',dis=false;
  if(cl){lab='방장이 시작하기를 기다려요…';dis=true;}else if(busy){lab='연결하는 중…';dis=true;}
  b.textContent=lab;b.disabled=dis;show('leaveBtn',room||busy);$('leaveBtn').textContent=busy?'취소':'방 나가기';}
function renderPlayers(){const el=$('plist');el.innerHTML='';let n=0;const rm=roomish();
  const mySeat=ONL.role==='client'?ONL.seat:ONL.role==='host'?(ONL.members.find(m=>m.me)||{seat:0}).seat:0;
  for(const s of rm?[mySeat]:HUMANS[cfg.mode]){const num=++n,team=s<2?0:1,sc=SCH[cfg.sch[team]],row=document.createElement('div');row.className='pl';
    const tg=document.createElement('span');tg.className='tag';tg.style.background=sc.c;tg.textContent=rm?'🙂 나 ('+(team?'⬆ ':'⬇ ')+sc.n+')':(team?'⬆ ':'⬇ ')+sc.n+' '+num+'P';row.appendChild(tg);
    const sg=document.createElement('span');sg.className='seg';row.appendChild(sg);seg(sg,INPUTS,()=>cfg.inp[num],v=>{cfg.inp[num]=v;renderPlayers();});
    if(cfg.inp[num]==='mb'){const c=MB[num],b=document.createElement('button');b.className='cbtn'+(c&&c.on?' ok':'');
      b.textContent=c&&c.busy?'연결하는 중…':c&&c.on?'✅ 연결됨 (누르면 끊기)':'🎮 연결하기';b.onclick=()=>mbConnect(num);row.appendChild(b);
      const f=document.createElement('button');f.className='cbtn flat';f.textContent=cfg.flip[num]?'↕ 앞뒤 반대 ✔':'↕ 앞뒤 반대';f.onclick=()=>{cfg.flip[num]=!cfg.flip[num];save();renderPlayers();};row.appendChild(f);if(c&&c.on){const lv=document.createElement('span');lv.className='mblive';lv.id='mbLive'+num;lv.title='기울이면 화살표가 바뀌어요';lv.textContent='●';row.appendChild(lv);}}
    // 캐릭터 꾸미기: 미리 보기, 이름(등에 새김), 장신구
    const cu=document.createElement('div');cu.className='cust';
    const pv=document.createElement('canvas');pv.className='pv';pv.dataset.num=num;pv.dataset.team=team;pv.setAttribute('aria-label',num+'P 미리 보기 (앞모습·뒷모습)');
    const nm=document.createElement('input');nm.type='text';nm.id='name'+num;nm.maxLength=NAME_MAX;nm.placeholder='이름 (등에 새겨져요)';nm.value=cfg.names[num]||'';nm.setAttribute('aria-label',num+'P 이름');nm.autocomplete='off';
    nm.oninput=()=>{cfg.names[num]=cleanName(nm.value);save();drawPreviews();if(rm)profChanged();};
    const ch=document.createElement('span');ch.className='accs';
    for(const [k,l] of ACC){const b=document.createElement('button');b.className='acc'+(cfg.acc[num]&&cfg.acc[num][k]?' on':'');b.textContent=l;b.setAttribute('aria-pressed',b.classList.contains('on'));
      b.onclick=()=>{const a=cfg.acc[num]=cfg.acc[num]||{};a[k]=!a[k];b.classList.toggle('on',a[k]);b.setAttribute('aria-pressed',a[k]);save();drawPreviews();if(rm)profChanged();};ch.appendChild(b);}
    cu.append(pv,nm,ch);row.appendChild(cu);
    el.appendChild(row);}
  drawPreviews();
  const ai=rm?0:4-HUMANS[cfg.mode].length;if(ai){const d=document.createElement('div');d.className='sub';d.style.margin='0';d.textContent='나머지 '+ai+'자리는 🤖 컴퓨터가 맡아요';el.appendChild(d);}}
renderSchools();renderPlayers();resize();
$('startBtn').onclick=()=>{const play=cfg.play;
  if(play==='join'){if(!ONL.role)joinRoom($('codeIn').value);return;}
  if(play==='host'&&ONL.role!=='host'){note('');hostRoom();return;}
  const need=[];let n=0;for(const s of roomish()?[0]:HUMANS[cfg.mode]){n++;if(cfg.inp[n]==='mb'&&!(MB[n]&&MB[n].on))need.push(n+'P');}
  if(need.length){note((roomish()?'':need.join(', ')+' ')+'마이크로비트를 먼저 연결하거나 키보드로 바꿔 주세요.');return;}note('');startMatch();};
$('leaveBtn').onclick=()=>{netReset();note('');menuUI();renderPlayers();};
function pause(m){if(state==='end'||state==='menu')return;paused=true;$('pauseMsg').textContent=m||(ONL.role?'방 경기는 멈추지 않아요! 빨리 돌아가요.':'');
  $('quitBtn').textContent=ONL.role==='host'?'방으로 돌아가기':ONL.role==='client'?'방 나가기':'처음으로';$('pauseOv').classList.remove('hide');pauseMB();touchUI();}
$('pauseBtn').onclick=()=>pause('');
$('resumeBtn').onclick=()=>{paused=false;$('pauseOv').classList.add('hide');touchUI();last=performance.now();};
function home(){state='menu';paused=false;P=[];TM=[];['pauseOv','endOv','hud','pauseBtn'].forEach(id=>$(id).classList.add('hide'));$('menu').classList.remove('hide');renderPlayers();menuUI();touchUI();resize();}
// 처음으로: 방장은 모두 방(자리표)으로 돌아가고, 들어온 기기는 방에서 나간다
const back=()=>{if(ONL.role==='client'){netReset();home();return;}home();lobbySend();};
$('quitBtn').onclick=back;$('homeBtn').onclick=back;$('againBtn').onclick=()=>{if(ONL.role!=='client')startMatch();};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(state==='serve'||state==='rally')&&!ONL.role)pause('');}); // 방 경기는 멈추지 않는다
document.addEventListener('contextmenu',e=>e.preventDefault());
menuUI();
