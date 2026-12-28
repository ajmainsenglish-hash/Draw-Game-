const P='https://www.free4talk.com',$=i=>document.getElementById(i);
const CL=['#ffffff','#c1c1c1','#ef130b','#ff7100','#ffe400','#00cc00','#00b2ff','#231fd3','#a300ba','#d37caa','#a0522d','#000000','#4c4c4c','#740b07'];
const DEF={rounds:3,time:80,choices:3,hints:2,lang:'en',custom:'',only:false};
let me=null,list=[],ready=false,S={phase:'lobby',set:Object.assign({},DEF),scores:{},chat:[],solved:{},gain:{},cr:0};
let priv={w:'',ch:[],rev:[]},tm=null,seq=0,all=[],known={};
let word=null,wKey=-1,myCh=[],myChK=-1;
const ids=()=>[...new Set([...list.map(p=>p.id),...(me?[me.id]:[])])],owner=()=>list.find(p=>p.role==='OWNER'),isO=()=>!!me&&me.role==='OWNER';
const isD=()=>!!me&&S.drawer===me.id&&(S.phase==='play'||S.phase==='choose');
const key=()=>S.round*100+S.ti;
const shuf=a=>a.slice().sort(()=>Math.random()-.5);
const norm=s=>String(s).trim().toLowerCase().split(' ').join('');
function lev(a,b){const m=[];for(let i=0;i<=a.length;i++)m[i]=[i];for(let j=1;j<=b.length;j++)m[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return m[a.length][b.length]}
function tx(to,data){const t=[].concat(to).filter(x=>x&&x!==me.id);if(t.length)window.parent.postMessage({cmd:'MESSAGE',protocol:'TCP',to:t.join('|'),data:data},P)}
const bc=d=>tx(ids(),d);
function push(){bc({type:'STATE',s:S});render()}
function pool(){const s=S.set;let a=[];if(s.lang!=='bn')a=a.concat(EN);if(s.lang!=='en')a=a.concat(BN);const c=String(s.custom).split(',').map(x=>x.trim()).filter(x=>x);return(s.only&&c.length)?c:a.concat(c)}
function addChat(c){c.n=++seq;S.chat.push(c);if(S.chat.length>40)S.chat.shift()}
function mkHint(){const w=[...priv.w],T=S.set.time,hn=S.set.hints,el=T-S.left;const k=Math.max(0,Math.min(hn,Math.floor(el/T*(hn+1))));const a=w.map(c=>c===' '?' ':'_');for(let i=0;i<k&&i<priv.rev.length;i++)a[priv.rev[i]]=w[priv.rev[i]];return a.join('')}

function startGame(){
 const pr=ids();if(pr.length<2)return;
 S.scores={};S.round=1;S.ti=0;S.order=shuf(pr);S.chat=[];S.cr=(S.cr||0)+1;
 beginChoose();
}
function beginChoose(){
 const pr=ids();
 while(S.ti<S.order.length&&!pr.includes(S.order[S.ti]))S.ti++;
 if(S.ti>=S.order.length){S.round++;S.ti=0;S.order=shuf(pr);if(S.round>S.set.rounds){finish();return}return beginChoose()}
 S.drawer=S.order[S.ti];
 const p=shuf(pool()).slice(0,S.set.choices);
 priv.ch=p;S.phase='choose';S.left=15;S.solved={};S.gain={};S.word=null;S.hint='';
 clr();all=[];bc({type:'CLEAR'});
 if(p.length===1){choose(p[0]);return}
 if(S.drawer===me.id){myCh=p;myChK=key()}else tx(S.drawer,{type:'CHOICES',w:p,k:key()});
 push();clearInterval(tm);tm=setInterval(tick,1000);
}
function choose(w){
 if(S.phase!=='choose')return;
 priv.w=w;const letters=[];[...w].forEach((c,i)=>{if(c!==' ')letters.push(i)});priv.rev=shuf(letters);
 S.phase='play';S.left=S.set.time;S.hint=mkHint();
 addChat({k:'draw',id:S.drawer});
 if(S.drawer===me.id){word=w;wKey=key()}else tx(S.drawer,{type:'SECRET',w:w,k:key()});
 push();clearInterval(tm);tm=setInterval(tick,1000);
}
function tick(){
 S.left--;
 if(S.phase==='choose'&&S.left<=0){choose(priv.ch[0]);return}
 if(S.phase==='play'){S.hint=mkHint();if(S.left<=0){endTurn();return}}
 if(S.phase==='reveal'&&S.left<=0){nextTurn();return}
 bc({type:'T',left:S.left,hint:S.hint});updTop();
}
function endTurn(){addChat({k:'word',w:priv.w});S.phase='reveal';S.word=priv.w;S.left=6;push()}
function nextTurn(){S.ti++;beginChoose()}
function finish(){clearInterval(tm);S.phase='end';push()}
function again(){clearInterval(tm);S={phase:'lobby',set:S.set,scores:{},chat:[],solved:{},gain:{},cr:(S.cr||0)+1};clr();all=[];bc({type:'CLEAR'});push()}

function onChat(id,t){
 t=String(t).slice(0,60);if(!t.trim())return;
 if(S.phase==='play'&&id!==S.drawer&&!S.solved[id]){
  if(norm(t)===norm(priv.w)){
   const g=100+Math.round(400*S.left/S.set.time);
   S.scores[id]=(S.scores[id]||0)+g;S.gain[id]=g;S.solved[id]=true;
   const n=Math.max(1,ids().length-1),dg=Math.round(300/n);
   S.scores[S.drawer]=(S.scores[S.drawer]||0)+dg;S.gain[S.drawer]=(S.gain[S.drawer]||0)+dg;
   addChat({k:'ok',id:id});
   if(id===me.id){word=priv.w;wKey=key()}else tx(id,{type:'SECRET',w:priv.w,k:key()});
   if(ids().filter(x=>x!==S.drawer).every(x=>S.solved[x])){endTurn();return}
   push();return;
  }
  const a=norm(t),b=norm(priv.w);
  if(b.length>=4&&lev(a,b)<=1){if(id===me.id)near();else tx(id,{type:'CLOSE'})}
  addChat({id:id,t:t});push();return;
 }
 addChat({id:id,t:t,sol:S.phase==='play'});push();
}
function ownerList(){
 const fresh=ids().filter(x=>x!==me.id&&!known[x]);
 ids().forEach(x=>known[x]=true);
 if(fresh.length){tx(fresh,{type:'STATE',s:S});if(all.length)tx(fresh,{type:'D',s:all})}
 if(S.phase!=='lobby'&&S.phase!=='end'){
  if(ids().length<2){again();return}
  if((S.phase==='choose'||S.phase==='play')&&!ids().includes(S.drawer)){if(S.phase==='play')endTurn();else nextTurn()}
 }
}