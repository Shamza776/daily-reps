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

function plan(i){
  if(i>=NF){const f=FIN[i-NF];return{wk:"Final review",code:"Redo a hard one",b:f[0],c:f[1],q:IQ[i%IQ.length]}}
  const w=W[Math.floor(i/5)],d=i%5;
  return{wk:`Week ${Math.floor(i/5)+1}: ${w.t}`,code:w.code,b:d<4?w.build[d]:w.ship,c:w.lc[d],q:IQ[i%IQ.length],ship:d==4};
}
const isOff=d=>d.getDay()%6==0||S.off.includes(`${pad(d.getMonth()+1)}-${pad(d.getDate())}`);
function build(){P=[];let d=parse(S.start),g=0;while(P.length<N&&g++<400){if(!isOff(d))P.push(key(d));d=addD(d,1)}}
const rec=i=>S.days[P[i]]||{};
const cnt=i=>{const r=rec(i);return(r.b?1:0)+(r.c?1:0)+(r.q?1:0)};
const tk=()=>key(new Date());
function lastIdx(){const t=tk();let j=-1;P.forEach((k,i)=>{if(k<=t)j=i});return j}
function streak(){let j=lastIdx();if(j>=0&&P[j]==tk()&&!cnt(j))j--;let s=0;while(j>=0&&cnt(j)){s++;j--}return s}
function best(){let b=0,s=0;for(let i=0;i<=Math.min(lastIdx(),N-1);i++){s=cnt(i)?s+1:0;b=Math.max(b,s)}return b}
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
  const rows=[["b","Build",p.ship?"Ship day":"45 min",p.b],["c","Code","30 min",`${p.c}. Pattern: ${p.code}.`],["q","Talk","15 min",`${p.q[1]} Answer out loud, or write it in Mock.`]];
  // Keep hint panels open across re-renders (ticking a task re-renders the list).
  const openD=new Set([...document.querySelectorAll("#tasks details[open]")].map(d=>d.dataset.d));
  const L=learnFor(sel),reads=(L.read||[]).map(([t2,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t2)}</a></li>`).join("");
  const extra={
    b:(L.hint?`<p>${esc(L.hint)}</p>`:"")+(reads?`<p class="sub">Reading for this week</p><ul>${reads}</ul>`:""),
    c:CODE_HINTS[p.c]?`<p>${esc(CODE_HINTS[p.c])}</p>`:"",
    q:TALK_TIPS[p.q[0]]?`<p><b>${esc(p.q[0])} question.</b> ${esc(TALK_TIPS[p.q[0]])}</p>`:""};
  const sumL={b:"Hint and reading",c:"Hint",q:"How to answer"};
  $("tasks").innerHTML=rows.map(([k,l,m,x])=>{const dk=sel+"-"+k;return`<div class="task"><button class="chk" data-k="${k}" aria-pressed="${!!r[k]}"><span class="box"></span><span><span class="lab"><b>${l}</b><i>${m}</i></span><p class="txt">${esc(x)}</p></span></button>${k=="c"?`<a class="lc" href="${lc(p.c)}" target="_blank" rel="noopener">Open on LeetCode</a>`:""}${extra[k]?`<details class="more" data-d="${dk}"${openD.has(dk)?" open":""}><summary>${sumL[k]}</summary>${extra[k]}</details>`:""}</div>`}).join("");
  renderQuiz(L,r);
  if(document.activeElement!==$("note"))$("note").value=r.note||"";

  const first=parse(S.start),last=parse(P[N-1]);
  const lead=(first.getDay()+6)%7;
  let h=["M","T","W","T","F","S","S"].map(x=>`<span>${x}</span>`).join("");
  for(let i=0;i<lead;i++)h+="<span></span>";
  for(let d=first;d<=last;d=addD(d,1)){
    const k=key(d),i=P.indexOf(k);
    if(i<0){h+=`<button class="cell rest" disabled aria-label="${fmt(d)} rest day">${d.getDate()}</button>`;continue}
    const c=cnt(i),cls=c?"l"+c:(k<t?"miss":"");
    h+=`<button class="cell ${cls}${k==t?" today":""}${i==sel?" sel":""}" data-i="${i}" aria-label="${fmt(d)}, day ${i+1}, ${c} of 3 done">${d.getDate()}</button>`;
  }
  $("cal").innerHTML=h;
  let dd=0,tt=0;P.forEach((_,i)=>{const c=cnt(i);if(c)dd++;tt+=c});
  $("s-days").textContent=dd;$("s-tasks").textContent=tt;$("s-best").textContent=best();

  let ph="";
  for(let w=0;w<=W.length;w++){
    const a=w*5,b=w<W.length?a+5:N;if(a>=N)break;
    const nm=w<W.length?`Week ${w+1}: ${W[w].t}`:"Final review",sub=w<W.length?`Coding pattern: ${W[w].code}`:"Redo hard problems and run full mocks";
    ph+=`<div class="week"><h3>${esc(nm)}</h3><p>${esc(sub)}</p>`;
    for(let i=a;i<b;i++){const q=plan(i),r2=rec(i);ph+=`<button class="row" data-i="${i}"><small>${esc(fmt(parse(P[i]),{day:"numeric",month:"short"}))}</small><span>${esc(q.b)}</span><span class="dots">${["b","c","q"].map(x=>`<i class="${r2[x]?"on":""}"></i>`).join("")}</span></button>`}
    ph+="</div>";
  }
  $("plan").innerHTML=ph;
  if(document.activeElement!==$("start"))$("start").value=S.start;
  if(document.activeElement!==$("off"))$("off").value=S.off.join(", ");
  renderMock();
}
// Learning material for practice day i: the week's reading, the day's hint and the day's quiz question.
function learnFor(i){
  const w=i<NF?Math.floor(i/5):W.length,d=i<NF?i%5:i-NF,L=LEARN[w]||{};
  return{read:L.read,hint:(L.hints||[])[d],quiz:(L.quiz||[])[d]};
}
function renderQuiz(L,r){
  const box=$("quiz");
  if(!L.quiz){box.hidden=true;return}
  box.hidden=false;
  const [q,opts,ans,why]=L.quiz,picked=r.qz;
  const done=picked!=null;
  let right=0,tried=0;P.forEach((_,i)=>{const x=rec(i).qz,lq=learnFor(i).quiz;if(x!=null&&lq){tried++;if(x===lq[2])right++}});
  box.innerHTML=`<div class="qhead"><h3>Quick quiz</h3><span>${tried?`${right} of ${tried} right so far`:"Doesn't affect your streak"}</span></div><p class="qq">${esc(q)}</p><div class="opts">${opts.map((o,j)=>`<button data-o="${j}" ${done?"disabled":""} class="${done&&j===ans?"right":""}${done&&j===picked&&j!==ans?" wrong":""}">${esc(o)}</button>`).join("")}</div>${done?`<p class="exp"><b>${picked===ans?"Correct.":"Not quite."}</b> ${esc(why)}</p>`:""}`;
}
function curQ(){return mockQ!=null?IQ[mockQ]:plan(sel).q}
function renderMock(){const q=curQ();$("mtype").textContent=q[0];$("mq").textContent=q[1];$("mtip").textContent=TALK_TIPS[q[0]]||""}

$("tasks").addEventListener("click",e=>{const b=e.target.closest(".chk");if(!b)return;const k=b.dataset.k;setDay(P[sel],{[k]:!rec(sel)[k]});render()});
$("quiz").addEventListener("click",e=>{const b=e.target.closest("[data-o]");if(!b||b.disabled)return;setDay(P[sel],{qz:+b.dataset.o});render()});
$("note").addEventListener("input",()=>setDay(P[sel],{note:$("note").value}));
$("prev").addEventListener("click",()=>{if(sel>0){sel--;render()}});
$("next").addEventListener("click",()=>{if(sel<N-1){sel++;render()}});
$("cal").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){sel=+b.dataset.i;render()}});
$("plan").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){sel=+b.dataset.i;location.hash="today";render();scrollTo(0,0)}});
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
  if(mockQ!=null){$("askHint").textContent="Switch to today's question to tick off today's Talk task.";return}
  setDay(P[sel],{q:true,ans:$("ans").value.slice(0,4000)});render();$("askHint").textContent="Today's Talk task is ticked off.";
});

// Voice answers: the browser's speech recognition types what you say into the answer box.
// Chrome and Edge support it (audio is processed by the browser's speech service). Elsewhere the button stays hidden.
{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const btn=$("rec"),tm=$("recT");
  if(!SR){$("recNote").textContent="Voice typing isn't available in this browser. Try Chrome, or use your keyboard's microphone button."}
  else{
    btn.hidden=false;
    let rec=null,on=false,t0=0,tick=null,base="";
    const stop=()=>{on=false;if(rec)rec.stop();clearInterval(tick);btn.textContent="Record answer";btn.classList.remove("live");try{localStorage.setItem("reps-ans",$("ans").value)}catch(e){}};
    const startOne=()=>{
      rec=new SR();rec.lang=navigator.language||"en-US";rec.continuous=true;rec.interimResults=true;
      base=$("ans").value;if(base&&!/\s$/.test(base))base+=" ";
      rec.onresult=e=>{let fin="",tmp="";for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=x;else tmp+=x}
        if(fin){base+=fin.trim()+" "}$("ans").value=base+tmp};
      rec.onerror=e=>{if(e.error==="not-allowed"||e.error==="service-not-allowed"){$("recNote").textContent="Microphone access was blocked. Allow it in your browser's site settings to record.";stop()}};
      rec.onend=()=>{if(on)startOne()};  // Chrome stops after a pause; keep going until you press Stop.
      rec.start();
    };
    btn.addEventListener("click",()=>{
      if(on){stop();return}
      on=true;t0=Date.now();btn.textContent="Stop";btn.classList.add("live");startOne();
      tm.textContent="0:00";clearInterval(tick);tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);tm.textContent=`${Math.floor(s/60)}:${pad(s%60)}`},500);
    });
  }
}

// Journal: every day's note in one place, with search and Markdown export.
function renderJournal(){
  const f=$("jq").value.trim().toLowerCase();
  const items=P.map((k,i)=>({k,i,r:rec(i)})).filter(x=>x.r.note||x.r.ans).reverse();
  const shown=items.filter(x=>!f||((x.r.note||"")+" "+(x.r.ans||"")).toLowerCase().includes(f));
  $("jcount").textContent=items.length?`${items.length} ${items.length==1?"entry":"entries"}`:"";
  $("jlist").innerHTML=shown.length?shown.map(({k,i,r})=>`<button class="entry" data-i="${i}"><small>${esc(fmt(parse(k),{weekday:"short",day:"numeric",month:"short"}))} · Day ${i+1} · ${esc(plan(i).wk)}</small>${r.note?`<p>${esc(r.note)}</p>`:""}${r.ans?`<p class="ansq"><b>Interview answer:</b> ${esc(r.ans.length>240?r.ans.slice(0,240)+"…":r.ans)}</p>`:""}</button>`).join("")
    :`<p class="hint">${items.length?"No entries match your search.":"Nothing yet. Write a line in \"One thing I learned\" on the Today tab and it shows up here."}</p>`;
}
$("jq").addEventListener("input",renderJournal);
$("jlist").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){sel=+b.dataset.i;location.hash="today";render();scrollTo(0,0)}});
$("jexport").addEventListener("click",()=>{
  const md=["# Daily reps journal",""].concat(P.map((k,i)=>({k,i,r:rec(i)})).filter(x=>x.r.note||x.r.ans).map(({k,i,r})=>
    `## Day ${i+1}, ${fmt(parse(k),{weekday:"long",day:"numeric",month:"long",year:"numeric"})}\n_${plan(i).wk}_\n\n${r.note||""}${r.ans?`\n\n**Interview answer** (${plan(i).q[1]})\n\n${r.ans}`:""}\n`)).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([md],{type:"text/markdown"}));a.download=`daily-reps-journal-${tk()}.md`;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
});

// Tabs, routed on the URL hash.
const VIEWS=["today","plan","mock","journal"];
function route(){
  const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):"today";
  for(const x of VIEWS)$("v-"+x).hidden=x!==v;
  if(v==="journal")renderJournal();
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
