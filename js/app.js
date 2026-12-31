// Daily reps: app logic. Progress is stored in this browser (localStorage).
{
const {W,FIN,IQ}=window;
const LEARN=window.LEARN||[],CODE_HINTS=window.CODE_HINTS||{},TALK_TIPS=window.TALK_TIPS||{};
const N=W.length*5+FIN.length,NF=W.length*5;
const pad=n=>String(n).padStart(2,"0");
const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=s=>{const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c)};
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const $=id=>document.getElementById(id);
const fmt=(d,o)=>d.toLocaleDateString(undefined,o||{weekday:"short",day:"numeric",month:"short"});
const lc=n=>"https://leetcode.com/problemset/?search="+encodeURIComponent(n);
const STORE="reps";

const DEF={start:"2026-12-21",off:["12-25","01-01","01-17"],days:{}};
let S=load();
let sel=null,mockQ=null,P=[];

function load(){
  try{const c=JSON.parse(localStorage.getItem(STORE)||"null");if(c&&c.days)return{...DEF,...c}}catch(e){}
  return structuredClone(DEF);
}
function save(quiet){try{localStorage.setItem(STORE,JSON.stringify(S))}catch(e){status("Couldn't save. Storage may be full or blocked.")}if(!quiet)dispatchEvent(new Event("reps:saved"))}
function status(t){$("status").textContent=t}

// Interview prep (Talk) is weekly: it's on the first practice day of each week only.
function plan(i){
  const wi=Math.floor(i/5),talk=i<NF?i%5==0:i==NF,q=IQ[wi%IQ.length];
  if(i>=NF){const f=FIN[i-NF];return{wk:"Final review",code:"Redo a hard one",b:f[0],c:f[1],q,talk}}
  const w=W[wi],d=i%5;
  return{wk:`Week ${wi+1}: ${w.t}`,code:w.code,b:d<4?w.build[d]:w.ship,c:w.lc[d],q,talk,ship:d==4};
}
const tasksOf=i=>plan(i).talk?["b","c","q"]:["b","c"];
const isOff=d=>d.getDay()%6==0||S.off.includes(`${pad(d.getMonth()+1)}-${pad(d.getDate())}`);
function build(){P=[];let d=parse(S.start),g=0;while(P.length<N&&g++<400){if(!isOff(d))P.push(key(d));d=addD(d,1)}}
const rec=i=>S.days[P[i]]||{};
const cnt=i=>{const r=rec(i);return tasksOf(i).filter(k=>r[k]).length};
// A day counts as practised if you did one of its tasks, caught up on an older task that day (cu),
// or ticked "Learned something else" (o) for learning done outside the plan.
const active=i=>cnt(i)>0||!!rec(i).cu||!!rec(i).o;
const tk=()=>key(new Date());
// Every date from the start of the plan to today. Rest days never break a streak, but add to it if you did something.
function history(){
  const t=tk(),out=[];
  for(let d=parse(S.start);key(d)<=t;d=addD(d,1)){const k=key(d),i=P.indexOf(k),r=S.days[k]||{};out.push({k,rest:i<0,on:i<0?!!(r.cu||r.o):active(i)})}
  return out;
}
function streak(){const t=tk();let s=0;for(const x of history().reverse()){if(x.on)s++;else if(!x.rest&&x.k!=t)break}return s}
function best(){let b=0,s=0;for(const x of history()){if(x.on)b=Math.max(b,++s);else if(!x.rest)s=0}return b}
// The date the "Learned something else" card writes to: the day on screen, or today itself on a rest day.
function noteDay(){const t=tk();return !P.includes(t)&&sel===defSel()?t:P[sel]}

// Catch up: tasks from past practice days that weren't ticked or removed. Nothing gets lost;
// one is suggested on Today as optional extra work, and doing it also counts as practice today.
const NAMES={b:"Build",c:"Code",q:"Talk"};
function backlog(){
  const t=tk(),out=[];
  P.forEach((k,i)=>{if(k>=t)return;const r=rec(i),sk=r.sk||{};for(const x of tasksOf(i))if(!r[x]&&!sk[x])out.push({i,k:x})});
  return out;
}
function itemText(it){const p=plan(it.i);return it.k=="b"?p.b:it.k=="c"?`${p.c} (${p.code})`:p.q[1]}
let cuOffset=0;
function defSel(){const t=tk();const i=P.findIndex(k=>k>=t);return i<0?N-1:i}
function setDay(k,patch){S.days[k]={...(S.days[k]||{}),...patch,t:Date.now()};save()}

function render(){
  build();
  if(sel==null)sel=defSel();
  const p=plan(sel),r=rec(sel),t=tk();
  $("kick").textContent=P[sel]==t?"Today":P[sel]<t?"Catching up":"Coming up";
  $("title").textContent=`Day ${sel+1} of ${N}`;
  $("wk").textContent=p.wk;
  $("date").textContent=fmt(parse(P[sel]),{weekday:"long",day:"numeric",month:"long"});
  $("prev").disabled=sel<=0;$("next").disabled=sel>=N-1;
  $("streak").textContent=streak();
  const ban=$("banner");
  if(t<S.start){ban.hidden=false;ban.textContent=`Your plan starts ${fmt(parse(S.start))}. Here's a preview.`}
  else if(t>P[N-1]){ban.hidden=false;ban.textContent="You've reached the end of the plan. Look back at your calendar below."}
  else if(isOff(parse(t))){ban.hidden=false;ban.textContent=`Today is a rest day. Your streak is safe. Next up is ${fmt(parse(P[defSel()]))}.`}
  else ban.hidden=true;
  const rows=[["b","Build",p.ship?"Ship day":"45 min",p.b],["c","Code","30 min",`${p.c}. Pattern: ${p.code}.`],["q","Talk","15 min · weekly",`${p.q[1]} Answer out loud, or write it in Mock.`]].filter(x=>x[0]!="q"||p.talk);
  // Keep hint panels open across re-renders (ticking a task re-renders the list).
  const openD=new Set([...document.querySelectorAll("#tasks details[open]")].map(d=>d.dataset.d));
  const L=learnFor(sel),reads=(L.read||[]).map(([t2,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t2)}</a></li>`).join("");
  const extra={
    b:(L.hint?`<p>${esc(L.hint)}</p>`:"")+(reads?`<p class="sub">Reading for this week</p><ul>${reads}</ul>`:""),
    c:CODE_HINTS[p.c]?`<p>${esc(CODE_HINTS[p.c])}</p>`:"",
    q:TALK_TIPS[p.q[0]]?`<p><b>${esc(p.q[0])} question.</b> ${esc(TALK_TIPS[p.q[0]])}</p>`:""};
  const sumL={b:"Hint and reading",c:"Hint",q:"How to answer"};
  $("tasks").innerHTML=rows.map(([k,l,m,x])=>{const dk=sel+"-"+k;return`<div class="task"><button class="chk" data-k="${k}" aria-pressed="${!!r[k]}"><span class="box"></span><span><span class="lab"><b>${l}</b><i>${m}</i></span><p class="txt">${esc(x)}</p></span></button>${k=="c"?`<a class="lc" href="${lc(p.c)}" target="_blank" rel="noopener">Open on LeetCode</a>`:""}${extra[k]?`<details class="more" data-d="${dk}"${openD.has(dk)?" open":""}><summary>${sumL[k]}</summary>${extra[k]}<p><button class="ask" data-ask="${esc(askTask(k,p))}">Ask Claude about this</button><span class="askmsg hint"></span></p></details>`:""}</div>`}).join("");
  const nt=P.findIndex((k,i)=>i>sel&&plan(i).talk);
  $("talkNote").textContent=p.talk?"":`Interview prep is weekly${nt>0?`, next on ${fmt(parse(P[nt]),{weekday:"long",day:"numeric",month:"short"})}`:""}. You can practise anytime in Mock.`;
  renderCatchup();
  if(window.Quiz)window.Quiz.card();
  const nd=noteDay(),nr=S.days[nd]||{};
  if(document.activeElement!==$("note")||$("note").dataset.k!==nd)$("note").value=nr.note||"";
  if($("note").dataset.k!==nd){$("note").dataset.k=nd;$("noteSaved").textContent="Saves automatically as you type."}
  $("otherTick").setAttribute("aria-pressed",!!nr.o);$("otherTick").disabled=nd>t;
  $("otherFor").textContent=nd>t?"you can tick this on the day":nd!==t?`for ${fmt(parse(nd))}`:P.includes(nd)?"counts as today's practice":"optional on a day off";

  const first=parse(S.start),last=parse(P[N-1]);
  const lead=(first.getDay()+6)%7;
  let h=["M","T","W","T","F","S","S"].map(x=>`<span>${x}</span>`).join("");
  for(let i=0;i<lead;i++)h+="<span></span>";
  for(let d=first;d<=last;d=addD(d,1)){
    const k=key(d),i=P.indexOf(k);
    if(i<0){const o=S.days[k]||{},did=o.o||o.cu;h+=`<button class="cell ${did?"l1":"rest"}${k==t?" today":""}" disabled aria-label="${fmt(d)} rest day${did?", practised":""}">${d.getDate()}</button>`;continue}
    const c=cnt(i),tot=tasksOf(i).length,cls=c>=tot?"l3":active(i)?"l1":(k<t?"miss":"");
    h+=`<button class="cell ${cls}${k==t?" today":""}${i==sel?" sel":""}" data-i="${i}" aria-label="${fmt(d)}, day ${i+1}, ${c} of ${tot} done${rec(i).o?", learned something else":""}">${d.getDate()}</button>`;
  }
  $("cal").innerHTML=h;
  let dd=0,tt=0;P.forEach((_,i)=>{const c=cnt(i);if(active(i))dd++;tt+=c});dd+=history().filter(x=>x.rest&&x.on).length;
  $("s-days").textContent=dd;$("s-tasks").textContent=tt;$("s-best").textContent=best();

  let ph="";
  for(let w=0;w<=W.length;w++){
    const a=w*5,b=w<W.length?a+5:N;if(a>=N)break;
    const nm=w<W.length?`Week ${w+1}: ${W[w].t}`:"Final review",sub=w<W.length?`Coding pattern: ${W[w].code}`:"Redo hard problems and run full mocks";
    ph+=`<div class="week"><h3>${esc(nm)}</h3><p>${esc(sub)}</p>`;
    for(let i=a;i<b;i++){const q=plan(i),r2=rec(i);ph+=`<button class="row" data-i="${i}"><small>${esc(fmt(parse(P[i]),{day:"numeric",month:"short"}))}</small><span>${esc(q.b)}</span><span class="dots">${tasksOf(i).map(x=>`<i class="${r2[x]?"on":""}"></i>`).join("")}</span></button>`}
    ph+="</div>";
  }
  $("plan").innerHTML=ph;
  if(document.activeElement!==$("start"))$("start").value=S.start;
  if(document.activeElement!==$("off"))$("off").value=S.off.join(", ");
  if(document.activeElement!==$("chatUrl"))$("chatUrl").value=S.chat||"";
  renderMock();
}
// Learning material for practice day i: the week's reading and the day's hint.
function learnFor(i){
  const w=i<NF?Math.floor(i/5):W.length,d=i<NF?i%5:i-NF,L=LEARN[w]||{};
  return{read:L.read,hint:(L.hints||[])[d],quiz:(L.quiz||[])[d]};
}
function askTask(k,p){
  if(k=="b")return`I'm learning AI engineering. Today's task: "${p.b}" (${p.wk}). Help me get started: explain the key ideas simply, give me a step-by-step plan in Python, and point out common mistakes. Don't write the whole solution for me.`;
  if(k=="c")return`I'm practising LeetCode "${p.c}" (pattern: ${p.code}) in Python. Explain the idea behind the pattern and give me hints one at a time, without the full solution unless I ask.`;
  return`I'm preparing for AI engineer interviews. Question: "${p.q[1]}" (${p.q[0]}). Explain what a strong answer covers and give me an outline, then ask me follow-up questions an interviewer might ask.`;
}
function renderCatchup(){
  const box=$("catchup"),items=backlog();
  if(!items.length){box.hidden=true;return}
  box.hidden=false;
  const cur=items[cuOffset%items.length],p=plan(cur.i);
  const row=(it,main)=>`<div class="cu${main?" main":""}"><small>${NAMES[it.k]} · ${esc(fmt(parse(P[it.i]),{weekday:"short",day:"numeric",month:"short"}))} · Day ${it.i+1}</small><p>${esc(itemText(it))}</p>${it.k=="c"?`<a href="${lc(plan(it.i).c)}" target="_blank" rel="noopener">Open on LeetCode</a>`:""}<div class="acts"><button class="btn${main?"":" alt"}" data-cu="done" data-i="${it.i}" data-k="${it.k}">Done</button>${main&&items.length>1?`<button class="btn alt" data-cu="next">Suggest another</button>`:""}<button class="btn alt" data-cu="drop" data-i="${it.i}" data-k="${it.k}">Remove</button></div></div>`;
  box.innerHTML=`<div class="qhead"><h3>Catch up</h3><span>Optional · ${items.length} saved</span></div><p class="hint" style="margin:6px 0 10px">Unfinished tasks are kept here, nothing is lost. If you have spare time, here's one. Doing it counts as practice today.</p>${row(cur,true)}${items.length>1?`<details class="all"><summary>See all ${items.length}</summary>${items.map(it=>row(it,false)).join("")}</details>`:""}`;
  if(box.dataset.open==="1")box.querySelector("details.all")?.setAttribute("open","");
}
function curQ(){return mockQ!=null?IQ[mockQ]:plan(sel).q}
function renderMock(){const q=curQ();$("mtype").textContent=q[0];$("mq").textContent=q[1];$("mtip").textContent=TALK_TIPS[q[0]]||""}

$("tasks").addEventListener("click",e=>{const b=e.target.closest(".chk");if(!b)return;const k=b.dataset.k;setDay(P[sel],{[k]:!rec(sel)[k]});render()});
$("catchup").addEventListener("toggle",e=>{if(e.target.matches("details.all"))$("catchup").dataset.open=e.target.open?"1":""},true);
$("catchup").addEventListener("click",e=>{
  const b=e.target.closest("[data-cu]");if(!b)return;
  if(b.dataset.cu=="next"){cuOffset++;render();return}
  const i=+b.dataset.i,k=b.dataset.k,r=rec(i);
  if(b.dataset.cu=="done"){setDay(P[i],{[k]:true});const t=tk();S.days[t]={...(S.days[t]||{}),cu:((S.days[t]||{}).cu||0)+1,t:Date.now()};save();status(`Nice. ${NAMES[k]} from ${fmt(parse(P[i]))} is done.`)}
  else{setDay(P[i],{sk:{...(r.sk||{}),[k]:true}});status(`Removed ${NAMES[k]} from ${fmt(parse(P[i]))}. You can still tick it on that day.`)}
  render();
});
// "Ask Claude": copies a ready-made question and opens Claude in a new tab, where you paste it. Free, no API key.
window.askClaude=(prompt,msgEl)=>{
  let ok=true;
  try{navigator.clipboard.writeText(prompt).catch(()=>{ok=false})}catch(e){ok=false}
  const chat=S.chat||"https://claude.ai/new";
  window.open(chat,"_blank","noopener");
  const m=S.chat?"Question copied. Paste it into your saved Claude chat (Ctrl+V, or long-press then Paste)."
    :"Question copied. Paste it into Claude. Tip: to always use the same chat, save its link in Plan → Settings.";
  if(msgEl)msgEl.textContent=m;else status(m);
};
document.addEventListener("click",e=>{const b=e.target.closest("[data-ask]");if(b){e.preventDefault();askClaude(b.dataset.ask,b.parentElement.querySelector(".askmsg"))}});
// Notes save as you type; the "Saved" line confirms it.
let savedT=null;
function saved(id){const el=$(id);el.textContent="Saving…";clearTimeout(savedT);savedT=setTimeout(()=>{el.textContent=`Saved ${new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}. It's in your Journal.`},400)}
// They write to the day the box was showing (dataset.k), even if midnight has passed since.
const saveNote=()=>{setDay($("note").dataset.k,{note:$("note").value});saved("noteSaved")};
$("note").addEventListener("input",()=>{if(stopVoice)stopVoice();saveNote()});
$("noteSave").addEventListener("click",()=>{if(stopVoice)stopVoice();saveNote()});
// Learning outside the plan: ticking it counts the day, with or without a note.
$("otherTick").addEventListener("click",()=>{const k=$("note").dataset.k,on=!(S.days[k]||{}).o;setDay(k,{o:on});render();$("noteSaved").textContent=on?"Ticked. This day counts.":"Unticked."});
$("jtick").addEventListener("click",()=>{const k=tk(),on=!(S.days[k]||{}).o;setDay(k,{o:on});render();renderJournal();$("jSaved").textContent=on?"Ticked. Today counts.":"Unticked."});
for(const id of["prev","next","cal"])$(id).addEventListener("click",()=>{if(stopVoice)stopVoice()});
$("prev").addEventListener("click",()=>{if(sel>0){sel--;render()}});
$("next").addEventListener("click",()=>{if(sel<N-1){sel++;render()}});
$("cal").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){sel=+b.dataset.i;render()}});
$("plan").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){sel=+b.dataset.i;location.hash="today";render();scrollTo(0,0)}});
// The Claude chat that "Ask Claude" opens. Kept in your own saved data (and synced), not in the site's code.
// Any claude.ai conversation address works (a chat, a project chat or a Claude Code session), but not a /share/ copy.
function chatOk(u){try{const x=new URL(u);return x.protocol=="https:"&&x.hostname=="claude.ai"&&x.pathname.length>1&&!x.pathname.startsWith("/share/")}catch(e){return false}}
$("saveChat").addEventListener("click",()=>{
  const u=$("chatUrl").value.trim();
  if(u&&/claude\.ai\/share\//.test(u)){$("chatMsg").textContent="That's a share link: a read-only public copy you can't continue. Open the conversation itself and copy the address bar instead.";return}
  if(u&&!chatOk(u)){$("chatMsg").textContent="Use the conversation's own address from the address bar. It starts https://claude.ai/";return}
  S.chat=u;S.ct=Date.now();save();$("chatMsg").textContent=u?"Saved. Ask Claude will open this chat.":"Cleared. Ask Claude will start a new chat.";
});
$("saveSet").addEventListener("click",()=>{
  const s=$("start").value;if(s)S.start=s;
  S.off=$("off").value.split(",").map(x=>x.trim()).filter(x=>/^\d\d-\d\d$/.test(x));
  S.st=Date.now();sel=null;save();render();status("Settings saved.");
});

// Backup and restore, so progress can move to a new phone.
$("backup").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify(S,null,1)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`daily-reps-backup-${tk()}.json`;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);status("Backup downloaded.");
});
$("restore").addEventListener("change",async e=>{
  const f=e.target.files[0];if(!f)return;
  try{const d=JSON.parse(await f.text());if(!d||typeof d.days!=="object")throw 0;S={...DEF,...d};sel=null;save();render();status("Progress restored.")}
  catch(err){status("That file isn't a Daily reps backup.")}
  e.target.value="";
});

// Mock interview: write an answer, then copy a ready-made prompt to get feedback from any AI assistant.
$("shuffle").addEventListener("click",()=>{let n;do n=Math.floor(Math.random()*IQ.length);while(n===mockQ);mockQ=n;renderMock()});
$("todayQ").addEventListener("click",()=>{mockQ=null;renderMock()});
try{$("ans").value=localStorage.getItem("reps-ans")||""}catch(e){}
$("ans").addEventListener("input",()=>{try{localStorage.setItem("reps-ans",$("ans").value)}catch(e){}});
$("copy").addEventListener("click",async()=>{
  const a=$("ans").value.trim(),q=curQ();
  if(a.length<30){$("askHint").textContent="Write a bit more first, at least a few sentences.";return}
  const prompt=`You are a senior interviewer hiring an AI engineer. Give honest, specific, encouraging feedback.\n\nQuestion type: ${q[0]}\nQuestion: ${q[1]}\n\nMy answer:\n"""\n${a}\n"""\n\nReply in under 220 words:\nScore: N/5\nWhat worked\nWhat was missing\nA stronger answer would (3 bullets)\nOne follow-up an interviewer might ask`;
  const open=' <a href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude</a>';
  try{await navigator.clipboard.writeText(prompt);$("askHint").innerHTML="Copied. Paste it into Claude to get feedback."+open}
  catch(e){$("askHint").innerHTML="Couldn't copy automatically. Select your answer, copy it by hand and paste it into Claude."+open}
});
$("doneQ").addEventListener("click",()=>{
  if(mockQ!=null){$("askHint").textContent="Switch to this week's question to tick off the weekly Talk task.";return}
  const ti=sel<NF?sel-sel%5:NF;  // this week's Talk day
  setDay(P[ti],{q:true,ans:$("ans").value.slice(0,4000)});render();$("askHint").textContent="This week's Talk task is ticked off.";
});

// Voice typing: the browser's speech recognition types what you say. Used by Mock, Today and the Journal.
// Chrome and Edge support it (audio is processed by the browser's speech service). Elsewhere the button stays hidden.
// begin() returns {el, text, write}: the box, the text so far, and a function that shows and saves the new text.
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let stopVoice=null;  // stops whichever recording is running; only one runs at a time
function voice({btn,time,note,label,begin,done}){
  if(!SR){note.textContent="Voice typing isn't available in this browser. Try Chrome, or use your keyboard's microphone button.";return}
  btn.hidden=false;
  let rec=null,on=false,tick=null,out=null,text="",quiet=0;
  // Pressing Stop waits for the last words; anything else (typing, changing day) drops them, so they can't overwrite your edits.
  const stop=(why,drop)=>{
    if(!on)return;
    on=false;stopVoice=null;clearInterval(tick);btn.textContent=label;btn.classList.remove("live");
    try{drop?rec.abort():rec.stop()}catch(e){}
    if(why)note.textContent=why;else if(done)done(text);
  };
  const session=()=>{
    const base=text&&!/\s$/.test(text)?text+" ":text;
    let heard=false;
    rec=new SR();rec.lang=navigator.language||"en-US";rec.continuous=true;rec.interimResults=true;
    rec.onresult=e=>{
      // Rebuild this session's words from all results each time. Chrome on Android repeats the
      // earlier words inside later results, so a result that extends what we have replaces it.
      let said="";
      for(let i=0;i<e.results.length;i++){
        const x=e.results[i][0].transcript.trim();if(!x)continue;
        said=!said||x.toLowerCase().startsWith(said.toLowerCase())?x:said+" "+x;
      }
      if(!said||(!on&&out.el.value!==text))return;
      heard=true;text=base+said;out.write(text);
    };
    rec.onerror=e=>{
      if(e.error==="not-allowed"||e.error==="service-not-allowed")stop("Microphone access was blocked. Allow it in your browser's site settings to record.");
      else if(e.error==="network")stop("Voice typing needs an internet connection. What you've said so far is kept, and you can type the rest.");
      else if(e.error==="audio-capture")stop("No microphone was found. You can type instead.");
    };
    // Chrome stops after a pause; keep going until you press Stop, or after a few silent rounds.
    rec.onend=()=>{if(!on)return;quiet=heard?0:quiet+1;if(quiet>=4)stop();else session()};
    try{rec.start()}catch(e){stop("Couldn't start recording. Try again, or type instead.")}
  };
  btn.addEventListener("click",()=>{
    if(on){stop();return}
    if(stopVoice)stopVoice();
    out=begin();text=out.text;quiet=0;on=true;stopVoice=()=>stop("",true);
    const t0=Date.now();btn.textContent="Stop";btn.classList.add("live");time.textContent="0:00";
    tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);time.textContent=`${Math.floor(s/60)}:${pad(s%60)}`},500);
    session();
  });
}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&stopVoice)stopVoice()});
voice({btn:$("rec"),time:$("recT"),note:$("recNote"),label:"Record answer",
  begin:()=>({el:$("ans"),text:$("ans").value,write:v=>{$("ans").value=v;try{localStorage.setItem("reps-ans",v)}catch(e){}}})});
// Speaking into a day's note. The day is fixed when you press the button, so words never land on another day.
const tickHint=(k,el)=>v=>{if(v.trim()&&!(S.days[k()]||{}).o)el.textContent="Saved to your Journal. Tick it to count the day."};
voice({btn:$("noteRec"),time:$("noteRecT"),note:$("noteSaved"),label:"Speak it",done:tickHint(()=>noteDay(),$("noteSaved")),
  begin:()=>{const k=noteDay();return{el:$("note"),text:$("note").value,write:v=>{setDay(k,{note:v});if(noteDay()===k)$("note").value=v}}}});
voice({btn:$("jrec"),time:$("jrecT"),note:$("jSaved"),label:"Speak it",done:tickHint(tk,$("jSaved")),
  begin:()=>{const k=tk();return{el:$("jnote"),text:$("jnote").value,write:v=>{setDay(k,{note:v});if(tk()===k)$("jnote").value=v}}}});

// Journal: every day's note in one place, with search and Markdown export.
// Entries come from every dated record, so notes written on weekends and days off show up too.
const entries=()=>Object.keys(S.days).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)).sort().map(k=>({k,i:P.indexOf(k),r:S.days[k]})).filter(x=>x.r.note||x.r.ans||x.r.o);
const label=(k,i)=>i>=0?`Day ${i+1} · ${plan(i).wk}`:"Day off";
function renderJournal(){
  if(!P.length)build();
  const f=$("jq").value.trim().toLowerCase();
  if(document.activeElement!==$("jnote"))$("jnote").value=(S.days[tk()]||{}).note||"";
  $("jtick").setAttribute("aria-pressed",!!(S.days[tk()]||{}).o);
  const items=entries().reverse();
  const shown=items.filter(x=>!f||((x.r.note||"")+" "+(x.r.ans||"")).toLowerCase().includes(f));
  $("jcount").textContent=items.length?`${items.length} ${items.length==1?"entry":"entries"}`:"";
  $("jlist").innerHTML=shown.length?shown.map(({k,i,r})=>`<button class="entry" data-i="${i}"><small>${esc(fmt(parse(k),{weekday:"short",day:"numeric",month:"short"}))} · ${esc(label(k,i))}${r.o?" · ✓ Learned something else":""}</small>${r.note?`<p>${esc(r.note)}</p>`:""}${r.ans?`<p class="ansq"><b>Interview answer:</b> ${esc(r.ans.length>240?r.ans.slice(0,240)+"…":r.ans)}</p>`:""}</button>`).join("")
    :`<p class="hint">${items.length?"No entries match your search.":"Nothing yet. Speak or write a line in \"Learned something else\" on the Today tab and it shows up here."}</p>`;
}
$("jq").addEventListener("input",renderJournal);
$("jlist").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b&&+b.dataset.i>=0){sel=+b.dataset.i;location.hash="today";render();scrollTo(0,0)}});
// Write today's entry straight from the Journal tab (the same note as "Learned something else" on Today).
function saveJ(){if(stopVoice)stopVoice();const t=tk();S.days[t]={...(S.days[t]||{}),note:$("jnote").value,t:Date.now()};save();saved("jSaved");renderJournal()}
$("jnote").addEventListener("input",()=>{if(stopVoice)stopVoice();const t=tk();S.days[t]={...(S.days[t]||{}),note:$("jnote").value,t:Date.now()};save();saved("jSaved")});
$("jnote").addEventListener("blur",renderJournal);
$("jsave").addEventListener("click",saveJ);
$("jexport").addEventListener("click",()=>{
  const md=["# Daily reps journal",""].concat(entries().map(({k,i,r})=>
    `## ${fmt(parse(k),{weekday:"long",day:"numeric",month:"long",year:"numeric"})}\n_${label(k,i)}${r.o?" · Learned something else":""}_\n\n${r.note||""}${r.ans?`\n\n**Interview answer**${i>=0?` (${plan(i).q[1]})`:""}\n\n${r.ans}`:""}\n`)).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([md],{type:"text/markdown"}));a.download=`daily-reps-journal-${tk()}.md`;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
});

// Tabs, routed on the URL hash.
const VIEWS=["today","plan","mock","journal"];
function route(){
  const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):"today";
  for(const x of VIEWS)$("v-"+x).hidden=x!==v;
  if(stopVoice)stopVoice();
  if(v==="journal")renderJournal();else if(sel!=null)render();
  document.querySelectorAll(".tabs a").forEach(a=>{if(a.dataset.v===v)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
}
addEventListener("hashchange",route);
// Re-render when the app comes back to the foreground, so "today" is right after midnight.
document.addEventListener("visibilitychange",()=>{if(!document.hidden){sel=null;render()}});
route();render();
status("Progress is saved on this phone. Sign in under Plan to sync it, or back it up in Settings.");

// Hooks for js/sync.js: read the state, and swap in a merged copy after syncing.
window.Reps={
  state:()=>S,
  replace(next){S={...DEF,...next};save(true);render()},
  commit(){save();render()},
  render:()=>render(),
  isOff:d=>isOff(d),
  week:()=>sel==null?0:(sel<NF?Math.floor(sel/5):W.length),
  status
};

// Service worker: makes the app installable and picks up new versions automatically.
if("serviceWorker" in navigator){
  navigator.serviceWorker.register("sw.js").then(reg=>{
    setInterval(()=>reg.update(),60*60*1000);
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)reg.update()});
  }).catch(()=>{});
  // Only reload when a newer version replaces an existing one, not on first install.
  const had=!!navigator.serviceWorker.controller;let reloaded=false;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!had||reloaded)return;reloaded=true;location.reload()});
}
}
