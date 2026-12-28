const cv=$('cv'),cx=cv.getContext('2d');
const PAL=['e6194b','3cb44b','f58231','4363d8','911eb4','0097a7','d81b60','7cb342','f4511e','6d4c41','00897b','5e35b1'];
let col='#000000',sz=4,last=null,buf=[],lastN=0,lastCR=-1,plKey='';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function pc(id){let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return PAL[h%PAL.length]}
function clr(){cx.fillStyle='#fff';cx.fillRect(0,0,800,600)}
function seg(a){cx.strokeStyle=String(a[4]);cx.lineWidth=+a[5]||4;cx.lineCap='round';cx.beginPath();cx.moveTo(a[0]*800,a[1]*600);cx.lineTo(a[2]*800,a[3]*600);cx.stroke()}
clr();
function pos(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
function canDraw(){return S.phase==='play'&&isD()}
function addSeg(a,b){const s=[a[0],a[1],b[0],b[1],col,sz];seg(s);buf.push(s);if(isO())all.push(s)}
cv.addEventListener('pointerdown',e=>{if(!canDraw())return;cv.setPointerCapture(e.pointerId);last=pos(e);addSeg(last,last)});
cv.addEventListener('pointermove',e=>{if(!canDraw()||!last)return;const p=pos(e);addSeg(last,p);last=p});
cv.addEventListener('pointerup',()=>{last=null});
setInterval(()=>{if(buf.length&&me){bc({type:'D',s:buf});buf=[]}},70);
function setC(c){col=c}
function setS(n){sz=+n}
function clearAll(){clr();if(isO())all=[];bc({type:'CLEAR'})}

function nm(id,c){return `<iframe class='nm' src='${P}/external-app-client.html?type=name&id=${id}&color=%23${c||pc(id)}&fontSize=14px&fontWeight=bold' sandbox='allow-scripts allow-same-origin'></iframe>`}
function av(id){return `<iframe class='av' src='${P}/external-app-client.html?type=avatar&id=${id}' sandbox='allow-scripts allow-same-origin'></iframe>`}
function sorted(){return ids().sort((a,b)=>(S.scores[b]||0)-(S.scores[a]||0))}
function wordVisible(){return word!==null&&wKey===key()&&(isD()||S.solved[me.id])}
function hintText(){
 const p=S.phase;
 if(p==='lobby')return 'WAITING';
 if(p==='choose')return 'CHOOSING A WORD';
 if(p==='reveal')return 'The word was '+esc(S.word);
 if(p==='end')return 'GAME OVER';
 return esc(wordVisible()?word:[...(S.hint||'')].join(' '));
}
function updTop(){
 const c=$('clk'),h=$('hn'),o=$('ovt');
 if(c)c.textContent=(S.phase==='lobby'||S.phase==='end')?'-':S.left;
 if(h)h.innerHTML=hintText();
 if(o)o.textContent=S.left;
}
function line(t,cls){const l=$('cl');l.insertAdjacentHTML('beforeend',`<div class='ln ${cls||''}'>${t}</div>`);l.scrollTop=l.scrollHeight}
function near(){line('Your guess is close!','near')}
function chatLine(c){
 if(c.k==='ok')return ['ok',`${nm(c.id,'1a9a1a')} guessed the word!`];
 if(c.k==='draw')return ['info',`${nm(c.id,'1b4bd1')} is drawing now!`];
 if(c.k==='word')return ['info',`The word was '${esc(c.w)}'`];
 return [c.sol?'sol':'',`${nm(c.id)}: ${esc(c.t)}`];
}
function syncChat(){
 if(S.cr!==lastCR){$('cl').innerHTML='';lastN=0;lastCR=S.cr}
 S.chat.filter(c=>c.n>lastN).forEach(c=>{
  lastN=Math.max(lastN,c.n);
  if(c.sol&&S.phase==='play'&&!(S.solved[me.id]||isD()))return;
  const r=chatLine(c);line(r[1],r[0]);
 });
}
function renderPlayers(){
 const a=sorted(),k=JSON.stringify([a.map(x=>[x,S.scores[x]||0]),S.drawer,S.solved,S.phase]);
 if(k===plKey)return;plKey=k;
 $('pl').innerHTML=a.map((id,i)=>`<div class='pr ${S.solved[id]?'ok':''}' style='border-left-color:#${pc(id)};background:#${pc(id)}22'><b>#${i+1}</b><div class='pi'>${nm(id)}<div>${S.scores[id]||0} points${id===me.id?' (You)':''}${S.drawer===id&&S.phase==='play'?' ✏️':''}</div></div>${av(id)}</div>`).join('');
}
function sel(k,opts){return `<select data-k='${k}' onchange='setOpt(this)' ${isO()?'':'disabled'}>`+opts.map(o=>`<option value='${o[0]}' ${String(S.set[k])===String(o[0])?'selected':''}>${o[1]}</option>`).join('')+'</select>'}
function setOpt(el){
 if(!isO())return;const k=el.dataset.k;
 S.set[k]=el.type==='checkbox'?el.checked:(k==='lang'||k==='custom')?el.value:+el.value;push();
}
function lobbyHTML(){
 const n=ids().length;
 return `<div class='lb'><h2>Game settings</h2><div class='grid2'><label>Rounds${sel('rounds',[2,3,4,5,6,8,10].map(x=>[x,x]))}</label><label>Draw time${sel('time',[30,45,60,80,100,120,150,180].map(x=>[x,x+'s']))}</label><label>Word choices${sel('choices',[1,2,3,4,5].map(x=>[x,x]))}</label><label>Hints${sel('hints',[0,1,2,3,4].map(x=>[x,x]))}</label><label>Word language${sel('lang',[['en','English'],['bn','Bangla'],['both','Both']])}</label></div><label>Custom words, comma separated<textarea rows='2' data-k='custom' onchange='setOpt(this)' ${isO()?'':'disabled'}>${esc(S.set.custom)}</textarea></label><label><input type='checkbox' data-k='only' onchange='setOpt(this)' ${S.set.only?'checked':''} ${isO()?'':'disabled'}> Use only my custom words</label><div class='chips'>${ids().map(id=>`<span class='chip'>${nm(id,'ffffff')}</span>`).join('')}</div><p>${n} player(s) here. You need at least 2.</p>${isO()?`<button class='go' onclick='startGame()' ${n<2?'disabled':''}>Start game!</button>`:'<p>Waiting for the host to start...</p>'}</div>`;
}
function pick(w){if(isO())choose(w);else tx(owner().id,{type:'PICK',w:w})}
function renderOv(){
 const o=$('ov'),p=S.phase;let h='',show=true;
 o.className='ov';
 if(p==='lobby'){h=lobbyHTML();o.className='ov solid'}
 else if(p==='choose'){
  h=(isD()&&myChK===key())?`<h2>Choose a word</h2><div>${myCh.map(w=>`<button class='wb' data-w='${esc(w)}' onclick='pick(this.dataset.w)'>${esc(w)}</button>`).join('')}</div><p>Time left: <b id='ovt'>${S.left}</b></p>`:`<h2>${nm(S.drawer,'ffffff')} is choosing a word!</h2><div style='font-size:46px'>🎨</div>`;
 }
 else if(p==='reveal'){h=`<h2>The word was <u>${esc(S.word)}</u></h2>`+Object.keys(S.gain).map(id=>`<div>${nm(id,'ffffff')} +${S.gain[id]}</div>`).join('')}
 else if(p==='end'){h=`<h1>Game over!</h1>`+sorted().slice(0,3).map((id,i)=>`<div>#${i+1} ${nm(id,'ffffff')} ${S.scores[id]||0} points</div>`).join('')+(isO()?`<button class='go' onclick='again()'>Play again</button>`:'<p>Waiting for the host...</p>')}
 else show=false;
 o.innerHTML=h;o.style.display=show?'flex':'none';
}
function renderTools(){
 const t=$('tools');
 if(!canDraw()){t.innerHTML='';return}
 t.innerHTML=`<div class='tb'>`+CL.map(c=>`<span class='sw' style='background:${c}' data-c='${c}' onclick='setC(this.dataset.c)'></span>`).join('')+[3,6,12,24].map(n=>`<span class='bs' data-n='${n}' onclick='setS(this.dataset.n)'><i style='width:${n}px;height:${n}px'></i></span>`).join('')+`<button onclick='clearAll()'>Clear</button></div>`;
}
function render(){
 if(window.parent===window){$('app').innerHTML='<div class="logo">Open this game inside a Free4Talk room.</div>';return}
 if(!ready||!me)return;
 $('top').innerHTML=`<div class='top'><div class='clock' id='clk'></div><div>Round ${S.round||1} of ${S.set.rounds}</div><div class='hint' id='hn'></div></div>`;
 updTop();renderPlayers();renderOv();renderTools();syncChat();
}
function sendC(){
 const i=$('gi'),t=i.value.trim();if(!t)return;i.value='';
 if(isO())onChat(me.id,t);else tx(owner().id,{type:'CHAT',t:t});
}
$('gi').addEventListener('keydown',e=>{if(e.key==='Enter')sendC()});

function onMsg(m){
 const d=m.data||{},o=owner(),fromO=!!o&&m.from===o.id;
 if(d.type==='D'&&Array.isArray(d.s)&&(fromO||m.from===S.drawer)){d.s.forEach(seg);if(isO()&&m.from===S.drawer)all.push(...d.s);return}
 if(d.type==='CLEAR'&&(fromO||m.from===S.drawer)){clr();if(isO()&&m.from===S.drawer)all=[];return}
 if(isO()){
  if(d.type==='CHAT')onChat(m.from,d.t);
  else if(d.type==='PICK'&&S.phase==='choose'&&m.from===S.drawer&&priv.ch.includes(d.w))choose(d.w);
  return;
 }
 if(!fromO)return;
 if(d.type==='STATE'){S=d.s;render()}
 else if(d.type==='T'){S.left=d.left;S.hint=d.hint;updTop()}
 else if(d.type==='CHOICES'){myCh=d.w;myChK=d.k;renderOv()}
 else if(d.type==='SECRET'){word=d.w;wKey=d.k;updTop()}
 else if(d.type==='CLOSE')near();
}
window.addEventListener('message',e=>{
 if(e.source!==window.parent||e.origin!==P)return;
 const m=e.data;if(!m||typeof m!=='object')return;
 if(m.cmd==='ME')me=m.data;
 else if(m.cmd==='PARTICIPANT_LIST'){list=m.data;if(ready){if(isO())ownerList();render()}}
 else if(m.cmd==='READY'){ready=true;ids().forEach(x=>known[x]=true);render()}
 else if(m.cmd==='MESSAGE')onMsg(m);
});
window.parent.postMessage({cmd:'READY'},P);
render();