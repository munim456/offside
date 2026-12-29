/* Matches: scores and league tables. Supabase collects them (supabase/08_scores.sql) and this page only reads that copy.
   The last copy stays on the device, so the page still opens without internet and says how old it is. */
function OffsideMatches({$,t,num,DB,bn}){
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
function row(m){
 const on=ON.includes(m.s),score=Number.isFinite(m.hg)&&Number.isFinite(m.ag)&&(on||['FINISHED','AWARDED','SUSPENDED'].includes(m.s));
 const mid=score?`${num(m.hg)}<i>-</i>${num(m.ag)}`:m.s==='TIMED'?clock(m.at):'<i>-</i>';
 let say=SAY[m.s]?t(SAY[m.s]):m.s==='SCHEDULED'?t(['Time not confirmed','সময় ঠিক হয়নি']):'';
 if(m.s==='IN_PLAY'&&Number.isFinite(m.min))say+=' '+num(m.min)+'’';
 if(Number.isFinite(m.hp)&&Number.isFinite(m.ap)&&m.s==='FINISHED')say=t(['Penalties','টাইব্রেকার'])+' '+num(m.hp)+'-'+num(m.ap);
 return`<li${on&&!old()?' class="on"':''}><span>${team(m.h)}</span><b${score?'':' class="at"'}>${mid}</b><span>${team(m.a)}</span>${say?`<small>${say}</small>`:''}</li>`}
const groups=list=>Object.keys(LEAGUE).map(c=>[c,list.filter(m=>m.c===c)]).filter(([,l])=>l.length).map(([c,l])=>`<div class="lg"><h3>${t(LEAGUE[c])}</h3><ul>${l.map(row).join('')}</ul></div>`).join('');
function fresh(){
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
function draw(){
 const e=$('#board');if(!e)return drawToday();
 const f=e.contains(document.activeElement)?document.activeElement:null,back=f&&(f.id?'#'+f.id:`[data-pick=${f.closest('[data-pick]').dataset.pick}] [data-to="${f.dataset.to}"]`);
 const roll=[...e.querySelectorAll('.roll')].map(r=>r.scrollLeft);
 e.innerHTML=board?`<section class="band">${scores()}</section><section class="band">${table()}<p class="src"><a href="https://www.football-data.org/">Football data provided by the Football-Data.org API</a></p></section>`
  :`<section class="band"><p class="none">${t(state==='fail'?['The scores did not load. Check your internet and try again.','স্কোর আসেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।']:state==='empty'?['Scores are not switched on yet.','স্কোর এখনো চালু হয়নি।']:['Getting the scores…','স্কোর আনা হচ্ছে…'])}</p>${state==='fail'?`<button class="btn" id="retry">${t(['Try again','আবার চেষ্টা করুন'])}</button>`:''}</section>`;
 e.querySelectorAll('.roll').forEach((r,i)=>{const p=r.querySelector('[aria-pressed=true]');if(roll.length)r.scrollLeft=roll[i];else if(p)r.scrollLeft=p.offsetLeft-r.offsetLeft-(r.clientWidth-p.offsetWidth)/2});
 if(back)$(back)?.focus({preventScroll:true})}
function click(e){
 const b=e.target.closest('button');if(!b)return;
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
 const list=matches().filter(m=>dayOf(m.at)===shift(0)).sort((a,b)=>ON.includes(b.s)-ON.includes(a.s)||(a.s==='FINISHED')-(b.s==='FINISHED')).slice(0,3);
 e.innerHTML=`<h2>${t(['Match scores','ম্যাচের স্কোর'])}</h2>${list.length?fresh()+`<div class="lg"><ul>${list.map(row).join('')}</ul></div>`:`<p class="lead">${t(['No matches today in the top leagues.','সেরা লিগগুলোতে আজ কোনো ম্যাচ নেই।'])}</p>`}<a class="btn" href="#matches">${t(['See all scores and tables','সব স্কোর ও তালিকা দেখুন'])}</a>`;e.hidden=false}
/* ---------- loading: at most once a minute, and only while someone is looking ---------- */
const looking=()=>document.visibilityState==='visible'&&($('#board')||$('#today'));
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
  if(b.matches){board=b;state='';try{localStorage.setItem(KEY,JSON.stringify(b))}catch{}}else state='empty'}
 catch(e){console.warn('Scores not loaded:',e.message);state=/^(42P01|PGRST205)$/.test(e.code||'')&&!board?'empty':'fail'}
 busy=false;draw();
 if(looking())timer=setTimeout(load,6e4)}
document.addEventListener('visibilitychange',()=>{if(looking()){draw();load()}});
addEventListener('online',()=>{asked=0;load()});
return{page,today,start(){drawToday();load()}}}
