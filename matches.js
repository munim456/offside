/* Matches: scores and league tables. Supabase collects them (supabase/08_scores.sql) and this page only reads that copy.
   The last copy stays on the device, so the page still opens without internet and says how old it is.
   Each match has its own page, such as #match-560716. What it shows beyond the score comes from supabase/09_match_details.sql. */
function OffsideMatches({$,t,num,DB,bn,toast}){
const KEY='offside-scores',TOP=10,OLD=30*6e4;
const LEAGUE={PL:['Premier League','প্রিমিয়ার লিগ'],PD:['La Liga','লা লিগা'],SA:['Serie A','সেরি আ'],BL1:['Bundesliga','বুন্দেসলিগা'],FL1:['Ligue 1','লিগ ওয়ান'],CL:['Champions League','চ্যাম্পিয়নস লিগ']};
const ON=['IN_PLAY','PAUSED','EXTRA_TIME','PENALTY_SHOOTOUT'];
const SAY={IN_PLAY:['Playing','খেলা চলছে'],PAUSED:['Half-time','বিরতি'],EXTRA_TIME:['Extra time','অতিরিক্ত সময়'],PENALTY_SHOOTOUT:['Penalty shoot-out','টাইব্রেকার'],FINISHED:['Full time','খেলা শেষ'],
 SUSPENDED:['Stopped','খেলা বন্ধ'],POSTPONED:['Postponed','পিছিয়ে গেছে'],CANCELLED:['Cancelled','বাতিল'],AWARDED:['Result awarded','ফল ঘোষিত']};
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const now=()=>Date.now();
let board=null,state='',day=null,league='PL',all=false,timer=0,asked=0,busy=false;
try{const b=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(b?.matches?.data))board=b}catch{}
/* ---------- dates, in the time zone of the phone ---------- */
const lang=()=>bn()?'bn-BD':'en-GB';
const fmt=(d,o)=>new Intl.DateTimeFormat(lang(),o).format(new Date(d));
const clock=d=>fmt(d,{hour:'numeric',minute:'2-digit',hour12:true,...(bn()?{dayPeriod:'short'}:{})});
const dayOf=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const shift=n=>{const x=new Date(now());x.setHours(12);x.setDate(x.getDate()+n);return dayOf(x)};
const dayName=k=>k===shift(0)?t(['Today','আজ']):k===shift(-1)?t(['Yesterday','গতকাল']):k===shift(1)?t(['Tomorrow','আগামীকাল']):fmt(k+'T12:00',{weekday:'short',day:'numeric',month:'short'});
/* ---------- pieces ---------- */
const matches=()=>(board?.matches.data||[]).filter(m=>LEAGUE[m.c]);
const days=()=>[...new Set(matches().map(m=>dayOf(m.at)))].sort();
const old=()=>now()-Date.parse(board.matches.checked_at)>OLD;
const team=v=>v?esc(v):t(['To be decided','ঠিক হয়নি']);
/* the two teams with the score, or the kick-off time, between them */
const scored=m=>Number.isFinite(m.hg)&&Number.isFinite(m.ag)&&(ON.includes(m.s)||['FINISHED','AWARDED','SUSPENDED'].includes(m.s));
function face(m){
 const score=scored(m);
 const mid=score?`${num(m.hg)}<i>-</i>${num(m.ag)}`:m.s==='TIMED'?clock(m.at):'<i>-</i>';
 let say=SAY[m.s]?t(SAY[m.s]):m.s==='SCHEDULED'?t(['Time not confirmed','সময় ঠিক হয়নি']):'';
 if(m.s==='IN_PLAY'&&Number.isFinite(m.min))say+=' '+num(m.min)+'’';
 if(Number.isFinite(m.hp)&&Number.isFinite(m.ap)&&m.s==='FINISHED')say=t(['Penalties','টাইব্রেকার'])+' '+num(m.hp)+'-'+num(m.ap);
 return`<span>${team(m.h)}</span><b${score?'':' class="at"'}>${mid}</b><span>${team(m.a)}</span>${say?`<small>${say}</small>`:''}`}
function row(m){
 const on=ON.includes(m.s);
 return`<li${on&&!old()?' class="on"':''}><a href="#match-${+m.id}">${face(m)}</a></li>`}
const groups=list=>Object.keys(LEAGUE).map(c=>[c,list.filter(m=>m.c===c)]).filter(([,l])=>l.length).map(([c,l])=>`<div class="lg"><h3>${t(LEAGUE[c])}</h3><ul>${l.map(row).join('')}</ul></div>`).join('');
const again=()=>`<button class="rf" data-refresh${busy?' aria-busy="true"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5M19.5 4v4h-4"/></svg>${t(['Refresh','রিফ্রেশ'])}</button>`;
const fresh=()=>`<div class="bar2">${told()}${again()}</div>`;
function told(){
 const at=board.matches.checked_at,when=(dayOf(at)===shift(0)?'':fmt(at,{day:'numeric',month:'short'})+', ')+clock(at);
 if(old()||state==='fail')return`<p class="when late">${t(['Could not get newer scores. These are from ','নতুন স্কোর আনা যায়নি। এগুলো এই সময়ের: '])}${when}${t(['.','।'])}</p>`;
 return`<p class="when">${board.about?.data.live?'':t(['Scores are delayed, so they can be behind the real match. ','স্কোর কিছুটা দেরিতে আসে, তাই আসল খেলার চেয়ে পিছিয়ে থাকতে পারে। '])}${t(['Last checked at ','শেষ দেখা হয়েছে: '])}${when}${t(['.','।'])}</p>`}
const pick=(name,items,on)=>`<div class="seg roll" data-pick="${name}">${items.map(([k,l])=>`<button data-to="${k}" aria-pressed="${k===on}">${l}</button>`).join('')}</div>`;
function scores(){
 const list=days();
 if(!list.length)return fresh()+`<p class="none">${t(['No matches in these leagues this week.','এই সপ্তাহে এসব লিগে কোনো ম্যাচ নেই।'])}</p>`;
 const today=shift(0);
 if(!list.includes(day))day=list.includes(today)?today:list.find(d=>d>today)||list.at(-1);
 return fresh()+pick('day',list.map(d=>[d,dayName(d)]),day)+groups(matches().filter(m=>dayOf(m.at)===day))}
function table(){
 const has=Object.keys(LEAGUE).filter(c=>board['table-'+c]?.data.length);if(!has.length)return'';
 if(!has.includes(league))league=has[0];
 const rows=board['table-'+league].data,cut=all?rows:rows.slice(0,TOP);
 const th=(s,l,c='')=>`<th scope="col"${c}><abbr title="${t(l)}">${t(s)}</abbr></th>`;
 return`<h2>${all?t(['Full table','পুরো তালিকা']):t(['Top 10','সেরা ১০'])}</h2>${pick('league',has.map(c=>[c,t(LEAGUE[c])]),league)}
 <table class="tb"><caption>${t(LEAGUE[league])}</caption><thead><tr>${th(['#','#'],['Position','অবস্থান'])}<th scope="col">${t(['Team','দল'])}</th>${th(['P','ম্যাচ'],['Played','খেলা ম্যাচ'])}${th(['W','জয়'],['Won','জয়'],' class="w"')}${th(['D','ড্র'],['Drawn','ড্র'],' class="w"')}${th(['L','হার'],['Lost','হার'],' class="w"')}${th(['GD','গোল ±'],['Goal difference','গোল ব্যবধান'])}${th(['Pts','পয়েন্ট'],['Points','পয়েন্ট'])}</tr></thead>
 <tbody>${cut.map(r=>`<tr><td>${num(+r.n)}</td><th scope="row">${team(r.t)}</th><td>${num(+r.p)}</td><td class="w">${num(+r.w)}</td><td class="w">${num(+r.d)}</td><td class="w">${num(+r.l)}</td><td>${r.gd>0?'+':''}${num(+r.gd)}</td><td><b>${num(+r.pts)}</b></td></tr>`).join('')}</tbody></table>
 ${rows.length>TOP?`<button class="btn line" id="all">${all?t(['Show the top 10','সেরা ১০ দেখান']):t([`Show all ${rows.length} teams`,`সব ${num(rows.length)}টি দল দেখান`])}</button>`:''}`}
/* ---------- drawing ---------- */
/* a new drawing gives the keyboard focus back to the same button */
function held(e){
 const f=e.contains(document.activeElement)?document.activeElement:null;if(!f)return'';
 return f.id?'#'+f.id:f.dataset.to?`[data-pick=${f.parentNode.dataset.pick}] [data-to="${f.dataset.to}"]`:'refresh'in f.dataset?'[data-refresh]':f.hash?`#app a[href="${f.hash}"]`:''}
function draw(){
 if($('#fixture'))return drawMatch();
 const e=$('#board');if(!e)return drawToday();
 const back=held(e);
 const roll=[...e.querySelectorAll('.roll')].map(r=>r.scrollLeft);
 e.innerHTML=board?`<section class="band">${scores()}</section><section class="band">${table()}<p class="src"><a href="https://www.football-data.org/">Football data provided by the Football-Data.org API</a></p></section>`
  :`<section class="band"><p class="none">${t(state==='fail'?['The scores did not load. Check your internet and try again.','স্কোর আসেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।']:state==='empty'?['Scores are not switched on yet.','স্কোর এখনো চালু হয়নি।']:['Getting the scores…','স্কোর আনা হচ্ছে…'])}</p>${state==='fail'?`<button class="btn" id="retry">${t(['Try again','আবার চেষ্টা করুন'])}</button>`:''}</section>`;
 e.querySelectorAll('.roll').forEach((r,i)=>{const p=r.querySelector('[aria-pressed=true]');if(roll.length)r.scrollLeft=roll[i];else if(p)r.scrollLeft=p.offsetLeft-r.offsetLeft-(r.clientWidth-p.offsetWidth)/2});
 if(back)$(back)?.focus({preventScroll:true})}
function click(e){
 const b=e.target.closest('button');if(!b)return;
 if('refresh'in b.dataset)return refresh();
 if(b.id==='all')all=!all;else if(b.id==='retry'){state='';asked=0;draw();return load()}
 else if(b.dataset.to){if(b.parentNode.dataset.pick==='day')day=b.dataset.to;else{league=b.dataset.to;all=false}}
 b.focus({preventScroll:true});draw()}
function page(){
 $('#app').innerHTML=`<section class="band mhead"><h1>${t(['Matches','ম্যাচ'])}</h1><p class="lead">${t(['Scores, kick-off times and tables from Europe’s top five leagues and the Champions League. Times are in your time zone.','ইউরোপের সেরা পাঁচ লিগ ও চ্যাম্পিয়নস লিগের স্কোর, খেলার সময় ও পয়েন্ট তালিকা। সময় আপনার এলাকার।'])}</p></section><div id="board"></div>`;
 $('#board').onclick=click;draw();load()}
/* The home page shows up to three of today's matches, those being played first. It stays empty until there are scores. */
const today=()=>'<section class="band" id="today" hidden></section>';
function drawToday(){
 const e=$('#today');if(!e||!board)return;
 const back=held(e);
 const list=matches().filter(m=>dayOf(m.at)===shift(0)).sort((a,b)=>ON.includes(b.s)-ON.includes(a.s)||(a.s==='FINISHED')-(b.s==='FINISHED')).slice(0,3);
 e.innerHTML=`<h2>${t(['Match scores','ম্যাচের স্কোর'])}</h2>${list.length?fresh()+`<div class="lg"><ul>${list.map(row).join('')}</ul></div>`:`<p class="lead">${t(['No matches today in the top leagues.','সেরা লিগগুলোতে আজ কোনো ম্যাচ নেই।'])}</p>`}<a class="btn" href="#matches">${t(['See all scores and tables','সব স্কোর ও তালিকা দেখুন'])}</a>`;e.hidden=false;e.onclick=x=>{if(x.target.closest('[data-refresh]'))refresh()};if(back)$(back)?.focus({preventScroll:true})}
/* ---------- one match ---------- */
const STAGE={FINAL:['Final','ফাইনাল'],SEMI_FINALS:['Semi-final','সেমিফাইনাল'],QUARTER_FINALS:['Quarter-final','কোয়ার্টার ফাইনাল'],LAST_16:['Round of 16','শেষ ষোলো'],PLAYOFFS:['Play-off','প্লে-অফ']};
const PART={match:['Match','ম্যাচ'],form:['Form','ফর্ম'],season:['Season','মৌসুম'],meet:['Past meetings','আগের দেখা']};
const matchId=()=>+/^#match-(\d+)$/.exec(location.hash)?.[1];
let part='match',shown=0,extra={},extraState='';
const none=p=>`<p class="none">${t(p)}</p>`;
const waiting=()=>none(extraState==='fail'?['This did not load. Check your internet and tap Refresh.','এটি আসেনি। ইন্টারনেট দেখে রিফ্রেশে ট্যাপ করুন।']:extraState==='ok'?['There is nothing to show here yet.','এখানে দেখানোর মতো এখনো কিছু নেই।']:['Getting the details…','বিস্তারিত আনা হচ্ছে…']);
const date=d=>fmt(d,{day:'numeric',month:'short',year:'numeric'});
const goals=g=>`${num(g.hg)}-${num(g.ag)}`+(Number.isFinite(g.hp)&&Number.isFinite(g.ap)?` (${num(g.hp)}-${num(g.ap)})`:'');
const VIEW={
 match(m){
  const list=[[['Competition','প্রতিযোগিতা'],t(LEAGUE[m.c])],
   [['Round','রাউন্ড'],STAGE[m.st]?t(STAGE[m.st]):Number.isFinite(m.md)?t(['Matchday ','ম্যাচডে '])+num(m.md):''],
   [['Kick-off','খেলা শুরু'],m.s==='SCHEDULED'?t(['Time not confirmed','সময় ঠিক হয়নি']):fmt(m.at,{weekday:'long',day:'numeric',month:'long'})+', '+clock(m.at)],
   [['Half-time score','বিরতির সময় স্কোর'],scored(m)&&Number.isFinite(m.hh)&&Number.isFinite(m.ha)&&!(m.s==='IN_PLAY'&&now()-Date.parse(m.at)<45*6e4)?num(m.hh)+'-'+num(m.ha):''],
   [['Referee','রেফারি'],m.ref?esc(m.ref):'']];
  return`<dl class="facts2">${list.filter(x=>x[1]).map(([k,v])=>`<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`},
 form(m){
  const f=extra['form-'+m.c];if(!f)return waiting();
  const one=(id,name)=>{
   const list=Array.isArray(f[id])?f[id]:[];
   return`<div><h2>${team(name)}</h2>${list.length?`<ul class="last">${list.map(g=>{const at=g.hi===id,d=(at?1:-1)*((g.hg-g.ag)||(g.hp-g.ap)||0),r=d>0?0:d<0?2:1;
    return`<li><b class="r${r}">${t([['W','D','L'][r],['জয়','ড্র','হার'][r]])}</b><span>${team(g.h)} ${t(['v','বনাম'])} ${team(g.a)}<small>${date(g.at)}</small></span><strong>${goals(g)}</strong></li>`}).join('')}</ul>`:none(['No finished games yet.','এখনো কোনো ম্যাচ শেষ হয়নি।'])}</div>`};
  return`<p class="when">${t([`Latest ${LEAGUE[m.c][0]} games, newest first.`,`${LEAGUE[m.c][1]}: সর্বশেষ ম্যাচ, নতুনটি আগে।`])}</p><div class="two">${one(m.hi,m.h)}${one(m.ai,m.a)}</div>`},
 season(m){
  const rows=board['table-'+m.c]?.data||[],h=rows.find(r=>r.i===m.hi),a=rows.find(r=>r.i===m.ai),g=extra['goals-'+m.c];
  const line=(k,l)=>Number.isFinite(h[k])&&Number.isFinite(a[k])?`<tr><td>${k==='gd'&&h[k]>0?'+':''}${num(h[k])}</td><th scope="row">${t(l)}</th><td>${k==='gd'&&a[k]>0?'+':''}${num(a[k])}</td></tr>`:'';
  const best=(id,name)=>{const l=(g||[]).filter(s=>s.i===id).slice(0,5);return`<div><h3>${team(name)}</h3>${l.length?`<ol class="best">${l.map(s=>`<li><span>${esc(s.p)}</span><b>${num(+s.g)}</b></li>`).join('')}</ol>`:none(['Nobody among the league’s top scorers.','লিগের সেরা গোলদাতাদের মধ্যে কেউ নেই।'])}</div>`};
  return(h&&a?`<table class="vs"><caption>${t(['In the table','পয়েন্ট তালিকায়'])}</caption><thead><tr><th scope="col">${team(m.h)}</th><td></td><th scope="col">${team(m.a)}</th></tr></thead><tbody>${line('n',['Position','অবস্থান'])}${line('pts',['Points','পয়েন্ট'])}${line('p',['Played','খেলা ম্যাচ'])}${line('w',['Won','জয়'])}${line('d',['Drawn','ড্র'])}${line('l',['Lost','হার'])}${line('gf',['Goals scored','গোল করেছে'])}${line('ga',['Goals let in','গোল খেয়েছে'])}${line('gd',['Goal difference','গোল ব্যবধান'])}</tbody></table>`:'')
   +(g?g.length?`<h2>${t(['Top scorers','সেরা গোলদাতা'])}</h2><div class="two">${best(m.hi,m.h)}${best(m.ai,m.a)}</div>`:'':waiting())},
 meet(m){
  const l=extra['meet-'+m.id];if(!l)return waiting();
  if(!l.length)return none(['No past meetings in the competitions we follow.','আমরা যেসব প্রতিযোগিতা দেখি, সেখানে এদের আগে দেখা হয়নি।']);
  return`<ul class="last">${l.map(g=>`<li class="mt"><span>${team(g.h)} ${t(['v','বনাম'])} ${team(g.a)}<small>${LEAGUE[g.c]?t(LEAGUE[g.c]):esc(g.cn)}, ${date(g.at)}</small></span><strong>${goals(g)}</strong></li>`).join('')}</ul>`}};
function match(){
 const id=matchId(),m=matches().find(x=>x.id===id);if(shown!==id){shown=id;part='match'}
 $('#app').innerHTML=`<div id="fixture"><h1>${m?`${team(m.h)} ${t(['v','বনাম'])} ${team(m.a)}`:t(['Match','ম্যাচ'])}</h1><div id="fx"></div></div>`;
 $('#fx').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if('refresh'in b.dataset)return refresh();
  if(b.dataset.to){part=b.dataset.to;b.focus({preventScroll:true});draw()}};
 draw();load();details()}
function drawMatch(){
 const e=$('#fx'),m=matches().find(x=>x.id===matchId()),back=held(e),roll=e.querySelector('.roll')?.scrollLeft;
 const bar=`<div class="bar2 fbar"><a class="back2" href="#matches">${t(['All matches','সব ম্যাচ'])}</a>${again()}</div>`;
 if(!m){e.innerHTML=bar+`<section class="band">${none(board?['This match is no longer on the list.','এই ম্যাচ আর তালিকায় নেই।']:state==='fail'?['The scores did not load. Check your internet and try again.','স্কোর আসেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।']:['Getting the scores…','স্কোর আনা হচ্ছে…'])}</section>`;return}
 $('#fixture h1').innerHTML=`${team(m.h)} ${t(['v','বনাম'])} ${team(m.a)}`;$('#where').textContent=$('#fixture h1').textContent;
 const parts=Object.keys(PART).filter(k=>k==='match'||(m.hi&&m.ai));if(!parts.includes(part))part='match';
 e.innerHTML=bar+`<div class="fx${ON.includes(m.s)&&!old()?' on':''}"><p>${t(LEAGUE[m.c])}</p><div class="fc">${face(m)}</div></div>
  <div class="parts" role="group" aria-label="${t(['Match details','ম্যাচের বিস্তারিত'])}">${pick('part',parts.map(k=>[k,t(PART[k])]),part)}</div>
  <section class="band info">${part==='match'?told():''}${VIEW[part](m)}<p class="src"><a href="https://www.football-data.org/">Football data provided by the Football-Data.org API</a></p></section>`;
 const r=e.querySelector('.roll');if(roll)r.scrollLeft=roll;const p=r.querySelector('[aria-pressed=true]');if(p.offsetLeft+p.offsetWidth>r.scrollLeft+r.clientWidth||p.offsetLeft<r.scrollLeft)r.scrollLeft=p.offsetLeft-20;
 if(back)$(back)?.focus({preventScroll:true})}
async function details(){
 const id=matchId(),m=matches().find(x=>x.id===id);if(!m||!DB)return;
 try{
  const c=await DB.client(),{data,error}=await c.from('score_extras').select('key,data').in('key',['form-'+m.c,'goals-'+m.c,'meet-'+id]);if(error)throw error;
  for(const r of data)extra[r.key]=r.data;extraState='ok'}
 catch(e){console.warn('Match details not loaded:',e.message);extraState='fail'}
 if(matchId()===id)draw()}
/* the Refresh button asks at once, instead of waiting for the next minute */
async function refresh(){
 if(busy)return;
 const had=board?.matches.checked_at;asked=0;const going=load();draw();await going;
 if($('#fixture'))details();
 toast(state==='fail'?['Could not get newer scores. Check your internet.','নতুন স্কোর আনা যায়নি। ইন্টারনেট দেখুন।']:board?.matches.checked_at===had?['You have the latest scores.','আপনি সর্বশেষ স্কোরই দেখছেন।']:['Scores refreshed.','স্কোর রিফ্রেশ হয়েছে।'])}
/* ---------- loading: at most once a minute, and only while someone is looking ---------- */
const looking=()=>document.visibilityState==='visible'&&($('#board')||$('#today')||$('#fixture'));
async function load(){
 clearTimeout(timer);
 if(!looking())return;
 const wait=asked+55e3-now();
 if(busy||wait>0){timer=setTimeout(load,Math.max(wait,1e3));return}
 busy=true;asked=now();
 try{
  if(!DB)throw Error('No database');
  const c=await DB.client(),{data,error}=await c.from('score_board').select('key,data,checked_at');if(error)throw error;
  const b=Object.fromEntries(data.map(r=>[r.key,r]));
  if(b.matches){const first=!board;board=b;state='';if(first&&$('#fixture'))details();try{localStorage.setItem(KEY,JSON.stringify(b))}catch{}}else state='empty'}
 catch(e){console.warn('Scores not loaded:',e.message);state=/^(42P01|PGRST205)$/.test(e.code||'')&&!board?'empty':'fail'}
 busy=false;draw();
 if(looking())timer=setTimeout(load,6e4)}
document.addEventListener('visibilitychange',()=>{if(looking()){draw();load()}});
addEventListener('online',()=>{asked=0;load();if($('#fixture'))details()});
return{page,match,today,start(){drawToday();load()}}}
