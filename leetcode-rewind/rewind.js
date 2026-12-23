const DATA_URL = "rewind-data.json";
let data = null, current = 0;
const $ = id => document.getElementById(id);
const slides = [...document.querySelectorAll(".slide")];
const chapterNames = ["~/rewind","whoami","stats","top","streak","contest","rewind.json","complete"];
function setText(id,value){const el=$(id);if(el)el.textContent=value??"—";}
function setBar(id,value,total){const el=$(id);if(el)el.style.width=(total?Math.max(0,Math.min(100,value/total*100)):0)+"%";}
function applyData(d){
  data=d; const total=Math.max(1,(+d.easy||0)+(+d.medium||0)+(+d.hard||0));
  ["displayName","summaryName"].forEach(id=>setText(id,id==="summaryName"?String(d.displayName||"Darsh Patel").toUpperCase():d.displayName));
  ["daysSinceStart"].forEach(id=>setText(id,d.daysSinceStart));
  ["solved","summarySolved"].forEach(id=>setText(id,d.solved));
  ["easy","summaryEasy"].forEach(id=>setText(id,d.easy));
  ["medium","summaryMedium"].forEach(id=>setText(id,d.medium));
  ["hard","summaryHard"].forEach(id=>setText(id,d.hard));
  ["accepted","summaryAccepted"].forEach(id=>setText(id,d.accepted));
  setText("submissions",d.submissions);setText("percentile",`${d.percentile}% of LeetCoders`);
  setText("mostAttempted",d.mostAttempted);setText("language",d.language);
  setText("longestStreak",d.longestStreak);setText("dailyChallenges",d.dailyChallenges);
  setText("solutions",d.solutions);setText("upvotes",d.upvotes);setText("contestRank",d.contestRank);
  setText("summaryStreak",d.longestStreak);setText("summaryDcc",d.dailyChallenges);
  setText("summaryRank",d.contestRank);setText("summarySolutions",d.solutions);
  setText("summaryUpvotes",d.upvotes);setText("summaryLanguage",d.language);
  [["easyBar",d.easy],["mediumBar",d.medium],["hardBar",d.hard],["summaryEasyBar",d.easy],["summaryMediumBar",d.medium],["summaryHardBar",d.hard]].forEach(([id,v])=>setBar(id,v,total));
  const tags=$("tags");tags.replaceChildren();(d.topTags||[]).forEach(t=>{const s=document.createElement("span");s.textContent=t;tags.append(s);});
  const heat=$("heatmap");heat.replaceChildren();for(let i=0;i<104;i++){const c=document.createElement("i");if([0,51,99,100,103].includes(i))c.className=i===103?"bright":"on";heat.append(c);}
  $("snapshotNote").textContent=d.snapshot?"2026 snapshot · supplied profile rewind data":"Profile data refreshed · annual metrics may be incomplete";
}
function show(index){current=Math.max(0,Math.min(slides.length-1,index));slides.forEach((s,i)=>s.classList.toggle("active",i===current));$("chapterName").textContent=chapterNames[current];$("counter").textContent=`${current+1}/8`;[...$("progress").children].forEach((p,i)=>p.classList.toggle("done",i<=current));$("prevButton").disabled=current===0;$("nextButton").disabled=current===slides.length-1;}
function buildProgress(){for(let i=0;i<8;i++){const p=document.createElement("i");$("progress").append(p);}}
async function loadData(){
  const local=await fetch(DATA_URL,{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("snapshot unavailable");return r.json();});
  applyData(local);
  // Best-effort public profile refresh. LeetCode's GraphQL endpoint is undocumented
  // for third-party clients and may reject browser CORS requests; retain snapshot if so.
  try{
    const query={query:"query userPublicProfile($username: String!) { matchedUser(username: $username) { username profile { realName } submitStats { acSubmissionNum { difficulty count } } } }",variables:{username:local.profileId}};
    const res=await fetch("https://leetcode.com/graphql/",{method:"POST",headers:{"content-type":"application/json","referer":"https://leetcode.com"},body:JSON.stringify(query)});
    if(!res.ok)throw Error("profile endpoint unavailable");
    const json=await res.json(),u=json?.data?.matchedUser;if(!u)throw Error("profile not found");
    const stats=u.submitStats?.acSubmissionNum||[];
    const all=stats.find(x=>x.difficulty==="All")?.count;
    if(Number.isFinite(all)){const refreshed={...local,displayName:u.profile?.realName||local.displayName,solved:all,snapshot:false};applyData(refreshed);$("status").textContent="Public profile refreshed · yearly rewind remains snapshot data";}
  }catch(e){$("status").textContent="Using saved 2026 rewind snapshot · live refresh unavailable";}
}
$("prevButton").addEventListener("click",()=>show(current-1));$("nextButton").addEventListener("click",()=>show(current+1));
document.querySelectorAll("[data-next]").forEach(b=>b.addEventListener("click",()=>show(1)));
$("restartButton").addEventListener("click",()=>show(0));
$("shareButton").addEventListener("click",async()=>{const url=location.href;try{if(navigator.share)await navigator.share({title:"My LeetCode Rewind 2026",text:"My 2026 coding year in review",url});else{await navigator.clipboard.writeText(url);$("shareButton").textContent="Link copied ✓";}}catch(e){}});
document.addEventListener("keydown",e=>{if(["ArrowRight","Enter"," "].includes(e.key)&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();show(current+1);}if(e.key==="ArrowLeft"){e.preventDefault();show(current-1);}if(e.key==="Home")show(0);if(e.key==="End")show(7);});
buildProgress();show(0);loadData();
// Interactive terminal command input
const terminalForm = $("terminalForm");
const terminalCommand = $("terminalCommand");
const commandFeedback = $("commandFeedback");
function runTerminalCommand(raw) {
  const cmd = raw.trim().toLowerCase();
  if (!cmd) return;
  const commands = {
    help: "Commands: next, prev, home, end, restart, whoami, stats, clear.",
    next: () => { show(current + 1); return `Opened slide ${current + 1} of ${slides.length}.`; },
    prev: () => { show(current - 1); return `Opened slide ${current + 1} of ${slides.length}.`; },
    home: () => { show(0); return "Returned to the beginning."; },
    end: () => { show(slides.length - 1); return "Jumped to the final slide."; },
    restart: () => { show(0); return "Rewind restarted."; },
    whoami: () => `Player: ${data?.displayName || "Darsh Patel"} · year 2026.`,
    stats: () => `Solved: ${data?.solved ?? 10} · Easy: ${data?.easy ?? 5} · Medium: ${data?.medium ?? 3} · Hard: ${data?.hard ?? 2}.`,
    clear: () => "Terminal cleared. Type help for commands."
  };
  const action = commands[cmd];
  commandFeedback.textContent = action ? (typeof action === "function" ? action() : action) : `Command not found: ${cmd}. Type help for available commands.`;
}
terminalForm.addEventListener("submit", event => {
  event.preventDefault();
  runTerminalCommand(terminalCommand.value);
  terminalCommand.value = "";
});
