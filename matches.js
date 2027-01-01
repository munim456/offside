/* Matches: scores and league tables. Supabase collects them (supabase/08_scores.sql) and this page only reads that copy.
   The last copy stays on the device, so the page still opens without internet and says how old it is.
   Their terms ask for a credit line in the app: it is in the footer of the home page.
   Each match has its own page, such as #match-560716. What it shows beyond the score comes from supabase/09_match_details.sql,
   and its lineups, events and statistics from supabase/10_lineups.sql. */
function OffsideMatches({$,t,num,DB,bn,toast}){
const KEY='offside-scores',TOP=10,OLD=30*6e4;
const LEAGUE={PL:['Premier League','প্রিমিয়ার লিগ'],PD:['La Liga','লা লিগা'],SA:['Serie A','সেরি আ'],BL1:['Bundesliga','বুন্দেসলিগা'],FL1:['Ligue 1','লিগ ওয়ান'],CL:['Champions League','চ্যাম্পিয়নস লিগ']};
const ON=['IN_PLAY','PAUSED','EXTRA_TIME','PENALTY_SHOOTOUT'];
const SAY={IN_PLAY:['Playing','খেলা চলছে'],PAUSED:['Half-time','বিরতি'],EXTRA_TIME:['Extra time','অতিরিক্ত সময়'],PENALTY_SHOOTOUT:['Penalty shoot-out','টাইব্রেকার'],FINISHED:['Full time','খেলা শেষ'],
 SUSPENDED:['Stopped','খেলা বন্ধ'],POSTPONED:['Postponed','পিছিয়ে গেছে'],CANCELLED:['Cancelled','বাতিল'],AWARDED:['Result awarded','ফল ঘোষিত']};
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const now=()=>Date.now();
let board=null,state='',day=null,league='PL',all=false,timer=0,asked=0,busy=false,turn=0;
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
/* The minute counts on from the last one we were given. Without one it is worked out from the kick-off time, and says "about".
   A score from an old copy gets no minute, because the match may be over: see face(). */
function minute(m){
 const say=(n,rough)=>{const v=num(n)+'’';return rough?t(['About ','প্রায় '])+v:v};
 if(Number.isFinite(m.min))return say(m.min);
 const c=board.clock?.data[m.id],since=(now()-Date.parse(c?.at))/6e4;
 if(since>=0&&since<60){
  const n=c.n+Math.floor(since);
  if(c.d==='Second half')return say(n>90?'90+':Math.max(n,46));
  if(c.d==='First half'&&n<=45)return say(Math.max(n,1));
  if(c.d==='Half time'&&since<10)return t(SAY.PAUSED);
  if(/^Finished/.test(c.d))return say('90+')}
 /* half-time and the added time before it take about 18 minutes */
 const e=Math.floor((now()-Date.parse(m.at))/6e4);
 return e<1?t(SAY.IN_PLAY):e<=45?say(e,1):e<64?say('45+'):e-18>90?say('90+'):say(e-18,1)}
/* the two teams with the score, or the kick-off time, between them */
const scored=m=>Number.isFinite(m.hg)&&Number.isFinite(m.ag)&&(ON.includes(m.s)||['FINISHED','AWARDED','SUSPENDED'].includes(m.s));
function face(m,where){
 const score=scored(m);
 const mid=score?`${num(m.hg)}<i>-</i>${num(m.ag)}`:m.s==='TIMED'?clock(m.at):'<i>-</i>';
 let say=SAY[m.s]?t(SAY[m.s]):m.s==='SCHEDULED'?t(['Time not confirmed','সময় ঠিক হয়নি']):'';
 if(m.s==='IN_PLAY')say=minute(m);
 if(ON.includes(m.s)&&old())say=t(['Last saved score','সর্বশেষ সংরক্ষিত স্কোর']);
 if(Number.isFinite(m.hp)&&Number.isFinite(m.ap)&&m.s==='FINISHED')say=t(['Penalties','টাইব্রেকার'])+' '+num(m.hp)+'-'+num(m.ap);
 /* the feed can be late to say that a match has begun */
 if(m.s==='TIMED'&&now()-Date.parse(m.at)>2*6e4)say=t(['Waiting for the score','স্কোরের অপেক্ষায়']);
 if(where)say=t(LEAGUE[m.c])+(say?', '+say:'');
 return`<span>${team(m.h)}</span><b${score?'':' class="at"'}>${mid}</b><span>${team(m.a)}</span>${say?`<small>${say}</small>`:''}`}
function row(m,where){
 const on=ON.includes(m.s);
 return`<li${on&&!old()?' class="on"':''}><a href="#match-${+m.id}">${face(m,where)}</a></li>`}
const groups=list=>Object.keys(LEAGUE).map(c=>[c,list.filter(m=>m.c===c)]).filter(([,l])=>l.length).map(([c,l])=>`<div class="lg"><h3>${t(LEAGUE[c])}</h3><ul>${l.map(m=>row(m)).join('')}</ul></div>`).join('');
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
 return f.id?'#'+f.id:f.dataset.to?`[data-pick=${f.parentNode.dataset.pick}] [data-to="${f.dataset.to}"]`:'refresh'in f.dataset?'[data-refresh]':f.dataset.more?`[data-more=${f.dataset.more}]`:f.hash?`#app a[href="${f.hash}"]`:''}
function draw(){
 if($('#fixture'))return drawMatch();
 const e=$('#board');if(!e)return drawToday();
 const back=held(e);
 const roll=[...e.querySelectorAll('.roll')].map(r=>r.scrollLeft);
 e.innerHTML=board?`<section class="band">${scores()}</section><section class="band">${table()}</section>`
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
/* The home page always shows what is being played now, today's matches and tomorrow's, by the day on the viewer's own phone.
   A long day is cut short, with the next kick-offs first. A day without matches says so. */
const today=()=>`<section class="band" id="today"></section>`;
const CUT={now:99,today:6,tomorrow:4};
let more={};
const due=m=>!over(m)&&!['POSTPONED','CANCELLED'].includes(m.s);
function daily(){
 const all=matches().sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)),on=all.filter(m=>ON.includes(m.s)&&!old()),day=n=>all.filter(m=>dayOf(m.at)===shift(n)&&!on.includes(m));
 const box=(k,name,list,empty)=>{
  /* next kick-offs, then the latest results, then matches that are off */
  const o=[...list.filter(due),...list.filter(over).reverse(),...list.filter(m=>!due(m)&&!over(m))],cut=more[k]?o:o.slice(0,CUT[k]);
  return`<div class="lg" data-day="${k}"><h3>${name}</h3>${o.length?`<ul>${cut.map(m=>row(m,1)).join('')}</ul>${o.length>CUT[k]?`<button class="btn line" data-more="${k}" aria-expanded="${!!more[k]}">${more[k]?t(['Show fewer','কম দেখান']):t([`Show all ${o.length}`,`সব ${num(o.length)}টি দেখান`])}</button>`:''}`:`<p class="none">${t(empty)}</p>`}</div>`};
 const d=(n,o)=>fmt(shift(n)+'T12:00',{weekday:'long',day:'numeric',month:'long',...o}),a=day(0),b=day(1),next=all.find(m=>dayOf(m.at)>shift(1)&&due(m)),then=next?[` The next ones are on ${dayName(dayOf(next.at))}.`,` পরের ম্যাচ ${dayName(dayOf(next.at))}।`]:['',''];
 return fresh()+(on.length?`<div class="live">${box('now',t(['Live now','এখন চলছে']),on)}</div>`:'')+`<div class="days">${box('today',`${t(['Today','আজ'])} <small>${d(0)}</small>`,a,on.length?['No other matches today.','আজ আর কোনো ম্যাচ নেই।']:['No matches today in the top leagues.','সেরা লিগগুলোতে আজ কোনো ম্যাচ নেই।'])}${box('tomorrow',`${t(['Tomorrow','আগামীকাল'])} <small>${d(1)}</small>`,b,['No matches tomorrow in the top leagues.'+then[0],'সেরা লিগগুলোতে আগামীকাল কোনো ম্যাচ নেই।'+then[1]])}</div>`}
function drawToday(){
 const e=$('#today');if(!e)return;
 /* a copy this old may not reach tomorrow */
 const back=held(e),use=board&&now()-Date.parse(board.matches.checked_at)<4*864e5;
 e.innerHTML=`<h2>${t(['Match scores','ম্যাচের স্কোর'])}</h2>${use?daily():`<div class="bar2"><p class="when">${t(state==='fail'?['The scores did not load. Check your internet and try again.','স্কোর আসেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।']:state==='empty'?['Scores are not switched on yet.','স্কোর এখনো চালু হয়নি।']:['Getting the scores…','স্কোর আনা হচ্ছে…'])}</p>${again()}</div>`}<a class="btn" href="#matches">${t(['See all scores and tables','সব স্কোর ও তালিকা দেখুন'])}</a>`;
 e.onclick=x=>{const b=x.target.closest('button');if(!b)return;if('refresh'in b.dataset)return refresh();if(b.dataset.more){more[b.dataset.more]=!more[b.dataset.more];b.focus({preventScroll:true});drawToday()}};
 if(back)$(back)?.focus({preventScroll:true})}
/* ---------- one match ---------- */
/* under or beside a match: the ones closest to it in time, its own league first, so a short page is never empty */
function others(m){
 const at=m?Date.parse(m.at):now(),gap=x=>Math.abs(Date.parse(x.at)-at)+(m&&x.c!==m.c?36e5*6:0);
 const l=matches().filter(x=>x!==m).sort((a,b)=>gap(a)-gap(b)).slice(0,6).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
 if(!l.length)return'';
 return`<aside class="more6"><h2>${t(['Other matches','অন্য ম্যাচ'])}</h2>${[...new Set(l.map(x=>dayOf(x.at)))].map(d=>`<div class="lg"><h3>${dayName(d)}</h3><ul>${l.filter(x=>dayOf(x.at)===d).map(m=>row(m)).join('')}</ul></div>`).join('')}</aside>`}
const STAGE={FINAL:['Final','ফাইনাল'],SEMI_FINALS:['Semi-final','সেমিফাইনাল'],QUARTER_FINALS:['Quarter-final','কোয়ার্টার ফাইনাল'],LAST_16:['Round of 16','শেষ ষোলো'],PLAYOFFS:['Play-off','প্লে-অফ']};
const PART={match:['Match','ম্যাচ'],line:['Lineups','একাদশ'],stats:['Stats','পরিসংখ্যান'],form:['Form','ফর্ম'],season:['Season','মৌসুম'],meet:['Past meetings','আগের দেখা']};
const matchId=()=>+/^#match-(\d+)$/.exec(location.hash)?.[1];
let part='match',shown=0,extra={},extraAt={},extraState='';
const none=p=>`<p class="none">${t(p)}</p>`;
const waiting=()=>none(extraState==='fail'?['This did not load. Check your internet and tap Refresh.','এটি আসেনি। ইন্টারনেট দেখে রিফ্রেশে ট্যাপ করুন।']:extraState==='ok'?['There is nothing to show here yet.','এখানে দেখানোর মতো এখনো কিছু নেই।']:['Getting the details…','বিস্তারিত আনা হচ্ছে…']);
const date=d=>fmt(d,{day:'numeric',month:'short',year:'numeric'});
const goals=g=>`${num(g.hg)}-${num(g.ag)}`+(Number.isFinite(g.hp)&&Number.isFinite(g.ap)?` (${num(g.hp)}-${num(g.ap)})`:'');
/* ---------- events, lineups and statistics ---------- */
const over=m=>['FINISHED','AWARDED'].includes(m.s),began=m=>ON.includes(m.s)||over(m)||m.s==='SUSPENDED';
const EVENT={Goal:['Goal','গোল'],'Own Goal':['Own goal','আত্মঘাতী গোল'],Penalty:['Penalty goal','পেনাল্টি গোল'],'Missed Penalty':['Missed penalty','পেনাল্টি মিস'],'Yellow Card':['Yellow card','হলুদ কার্ড'],'Red Card':['Red card','লাল কার্ড'],
 Substitution:['Substitution','বদলি'],'VAR Goal Confirmed':['VAR: goal stands','ভিএআর: গোল বহাল'],'VAR Goal Cancelled':['VAR: no goal','ভিএআর: গোল বাতিল'],'VAR Goal Cancelled - Offside':['VAR: no goal, offside','ভিএআর: গোল বাতিল, অফসাইড'],
 'VAR Penalty':['VAR: penalty given','ভিএআর: পেনাল্টি দেওয়া হয়েছে'],'VAR Penalty Cancelled':['VAR: no penalty','ভিএআর: পেনাল্টি বাতিল']};
const GOAL=['Goal','Own Goal','Penalty'];
const MARK={goal:'<svg class="mk" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#fff"/><path d="M10 5.6l4.2 3-1.6 5H7.4l-1.6-5z" fill="#22101a"/></svg>',yellow:'<i class="mk cd"></i>',red:'<i class="mk cd rd"></i>',
 sub:'<svg class="mk" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 17V4M2.5 7.5L6 4l3.5 3.5" stroke="#5fd08c"/><path d="M14 3v13M10.5 12.5L14 16l3.5-3.5" stroke="#ff8a7d"/></svg>',var:'<i class="mk vr">VAR</i>'};
const mark=k=>GOAL.includes(k)?MARK.goal:k==='Yellow Card'?MARK.yellow:k==='Red Card'?MARK.red:k==='Substitution'?MARK.sub:k.startsWith('VAR')?MARK.var:'<i class="mk"></i>';
const least=v=>num(esc(v))+'’';
/* these come from another source and less often than the score, so say when */
const upd=(m,k)=>ON.includes(m.s)&&extraAt[k]?`<p class="when">${t(['Updated at ','হালনাগাদ: '])}${clock(extraAt[k])}${t(['. This can differ from the score for a few minutes.','। কয়েক মিনিট স্কোরের সঙ্গে না-ও মিলতে পারে।'])}</p>`:'';
function events(m){
 const l=extra['info-'+m.id]?.ev;if(!l?.length)return'';
 return`<h2>${t(['What happened','যা যা হয়েছে'])}</h2>${upd(m,'info-'+m.id)}<ol class="evs">${l.map(e=>{
  const say=EVENT[e.k]?t(EVENT[e.k]):esc(e.k),swap=e.k==='Substitution';
  return`<li class="${e.s==='a'?'aw':'hm'}"><b>${least(e.m)}</b>${mark(e.k)}<span>${swap&&e.o?`${t(['On','নামলেন'])}: ${esc(e.o)}<small>${t(['Off','উঠলেন'])}: ${esc(e.p)}</small>`:`${esc(e.p)||say}<small>${say}${e.o&&e.k==='Goal'?`, ${t(['set up by','সহায়তা'])} ${esc(e.o)}`:''}</small>`}</span></li>`}).join('')}</ol>`}
/* what each player did, by player number */
function deeds(id){
 const d={},at=i=>d[i]??={g:0,own:0,y:0,r:0};
 for(const e of extra['info-'+id]?.ev||[]){
  if(!e.i)continue;
  if(e.k==='Goal'||e.k==='Penalty')at(e.i).g++;else if(e.k==='Own Goal')at(e.i).own++;else if(e.k==='Yellow Card')at(e.i).y++;else if(e.k==='Red Card')at(e.i).r++;
  else if(e.k==='Substitution'){at(e.i).off=e.m;if(e.oi)at(e.oi).on=e.m}}
 return d}
const did=x=>!x?'':[x.g?MARK.goal.repeat(Math.min(x.g,5))+hid(t(EVENT.Goal)+(x.g>1?' '+num(x.g):'')):'',x.own?`<i class="mk og">${t(['OG','আত্মঘাতী'])}</i>`:'',x.r?MARK.red+hid(t(EVENT['Red Card'])):x.y?MARK.yellow+hid(t(EVENT['Yellow Card'])):''].join('');
const hid=s=>`<span class="hid">${s}</span>`;
const last=n=>String(n||'').replace(/^\S+\s+(?=\S)/,'');
function side(s,name,d){
 const swap=x=>x?.off?`<small class="off">${hid(t(['Off','উঠলেন']))}${least(x.off)}</small>`:'';
 return`<div><h2>${team(name)}${s.f?` <small>${num(esc(s.f))}</small>`:''}</h2>
 <div class="xi11">${[...s.x].reverse().map(r=>`<ul>${r.map(p=>`<li><b>${Number.isFinite(p.n)?num(p.n):''}</b><span>${esc(last(p.p))}</span><em>${did(d[p.i])}${swap(d[p.i])}</em></li>`).join('')}</ul>`).join('')}</div>
 ${s.b?.length?`<h3>${t(['Bench','বেঞ্চ'])}</h3><ul class="bench">${[...s.b].sort((a,b)=>!!d[b.i]?.on-!!d[a.i]?.on).map(p=>`<li><b>${Number.isFinite(p.n)?num(p.n):''}</b><span>${esc(p.p)}</span><em>${did(d[p.i])}${d[p.i]?.on?`<small class="on2">${t(['On','নামলেন'])} ${least(d[p.i].on)}</small>`:''}</em></li>`).join('')}</ul>`:''}</div>`}
const STAT=[['Possession',['Possession','বল দখল'],v=>Math.round(v*100)+'%'],['Expected Goals',['Expected goals','সম্ভাব্য গোল'],v=>v.toFixed(2)],['shots',['Shots','শট']],['Shots on target',['Shots on target','লক্ষ্যে শট']],['Total passes',['Passes','পাস']],['acc',['Passes completed','সফল পাস'],v=>Math.round(v*100)+'%'],
 ['Corners',['Corners','কর্নার']],['Offsides',['Offsides','অফসাইড']],['Fouls',['Fouls','ফাউল']],['Tackles',['Tackles','ট্যাকল']],['Goalkeeper saves',['Saves','গোলকিপারের সেভ']],['Yellow cards',['Yellow cards','হলুদ কার্ড']],['Red cards',['Red cards','লাল কার্ড']]];
const late=m=>extraState==='ok'?none(over(m)?['These are not available for this match.','এই ম্যাচের জন্য এগুলো পাওয়া যায়নি।']:['These are not in yet. Check again in a few minutes.','এগুলো এখনো আসেনি। কয়েক মিনিট পরে আবার দেখুন।']):waiting();
/* before kick-off there is little to say, so the page also shows how both teams have been playing */
const soon=m=>began(m)||!(m.hi&&m.ai)||!extra['form-'+m.c]?'':`<div class="soon6">${VIEW.form(m)}</div>`;
const VIEW={
 line(m){
  const l=extra['line-'+m.id];
  if(!l)return extraState==='ok'&&!began(m)?none(['The lineups appear here about half an hour before kick-off.','খেলা শুরুর প্রায় আধা ঘণ্টা আগে একাদশ এখানে আসে।'])+soon(m):late(m);
  const d=deeds(m.id);return`<div class="two">${side(l.h,m.h,d)}${side(l.a,m.a,d)}</div>`},
 stats(m){
  const s=extra['info-'+m.id]?.st;
  if(!s)return extraState==='ok'&&!began(m)?none(['Match stats appear here once the match is under way.','খেলা শুরু হলে পরিসংখ্যান এখানে আসে।'])+soon(m):late(m);
  const v={...s};
  if(s['Shots on target']&&s['Shots off target']&&s['Blocked shots'])v.shots=[0,1].map(i=>s['Shots on target'][i]+s['Shots off target'][i]+s['Blocked shots'][i]);
  if(s['Successful passes']&&s['Total passes']?.every(x=>x>0))v.acc=[0,1].map(i=>s['Successful passes'][i]/s['Total passes'][i]);
  return upd(m,'info-'+m.id)+`<div class="sth"><span>${team(m.h)}</span><span>${team(m.a)}</span></div><dl class="sts">${STAT.filter(([k])=>v[k]?.every(Number.isFinite)).map(([k,l,f=String])=>{const [h,a]=v[k],all=h+a;
   return`<div><dt>${t(l)}</dt><dd class="${h>a?'top1':''}">${num(f(h))}</dd><dd class="${a>h?'top1':''}">${num(f(a))}</dd><i aria-hidden="true"><u style="width:${all?h/all*100:0}%"></u><u style="width:${all?a/all*100:0}%"></u></i></div>`}).join('')}</dl>`},
 match(m){
  const list=[[['Competition','প্রতিযোগিতা'],t(LEAGUE[m.c])],
   [['Round','রাউন্ড'],STAGE[m.st]?t(STAGE[m.st]):Number.isFinite(m.md)?t(['Matchday ','ম্যাচডে '])+num(m.md):''],
   [['Kick-off','খেলা শুরু'],m.s==='SCHEDULED'?t(['Time not confirmed','সময় ঠিক হয়নি']):fmt(m.at,{weekday:'long',day:'numeric',month:'long'})+', '+clock(m.at)],
   [['Half-time score','বিরতির সময় স্কোর'],scored(m)&&Number.isFinite(m.hh)&&Number.isFinite(m.ha)&&!(m.s==='IN_PLAY'&&now()-Date.parse(m.at)<45*6e4)?num(m.hh)+'-'+num(m.ha):''],
   [['Referee','রেফারি'],m.ref?esc(m.ref):''],
   [['Stadium','স্টেডিয়াম'],[extra['info-'+m.id]?.v,extra['info-'+m.id]?.vc].filter(Boolean).map(esc).join(', ')]],ev=events(m);
  return ev+`<dl class="facts2">${list.filter(x=>x[1]).map(([k,v])=>`<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`+soon(m)},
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
 if(!m){e.innerHTML=bar+`<section class="band">${none(board?['This match is no longer on the list.','এই ম্যাচ আর তালিকায় নেই।']:state==='fail'?['The scores did not load. Check your internet and try again.','স্কোর আসেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।']:['Getting the scores…','স্কোর আনা হচ্ছে…'])}${board?others():''}</section>`;return}
 $('#fixture h1').innerHTML=`${team(m.h)} ${t(['v','বনাম'])} ${team(m.a)}`;$('#where').textContent=$('#fixture h1').textContent;
 const parts=Object.keys(PART).filter(k=>['match','line','stats'].includes(k)||(m.hi&&m.ai));if(!parts.includes(part))part='match';
 e.innerHTML=bar+`<div class="fx${ON.includes(m.s)&&!old()?' on':''}"><p>${t(LEAGUE[m.c])}</p><div class="fc">${face(m)}</div></div>
  <div class="parts" role="group" aria-label="${t(['Match details','ম্যাচের বিস্তারিত'])}">${pick('part',parts.map(k=>[k,t(PART[k])]),part)}</div>
  <section class="band info"><div>${part==='match'?told():''}${VIEW[part](m)}</div>${others(m)}</section>`;
 const r=e.querySelector('.roll');if(roll)r.scrollLeft=roll;const p=r.querySelector('[aria-pressed=true]');if(p.offsetLeft+p.offsetWidth>r.scrollLeft+r.clientWidth||p.offsetLeft<r.scrollLeft)r.scrollLeft=p.offsetLeft-20;
 if(back)$(back)?.focus({preventScroll:true})}
async function details(quick){
 const id=matchId(),m=matches().find(x=>x.id===id);if(!m||!DB)return;
 if(extraState!=='ok')quick=false;
 try{
  const data=await DB.read(`score_extras?select=key,data,checked_at&key=in.(${['line-'+id,'info-'+id,...quick?[]:['form-'+m.c,'goals-'+m.c,'meet-'+id]]})`);
  for(const r of data){extra[r.key]=r.data;extraAt[r.key]=r.checked_at}extraState='ok'}
 catch(e){console.warn('Match details not loaded:',e.message);if(!quick)extraState='fail'}
 if(matchId()===id)draw()}
/* the Refresh button asks at once, instead of waiting for the next minute */
let going=false;
async function refresh(){
 if(busy){if(now()-asked<4e3)return;restart()}
 const had=board?.matches.checked_at;asked=0;going=true;const done=load();draw();await done;going=false;
 if($('#fixture'))details();
 toast(state==='fail'?['Could not get newer scores. Check your internet.','নতুন স্কোর আনা যায়নি। ইন্টারনেট দেখুন।']:board?.matches.checked_at===had?['You have the latest scores.','আপনি সর্বশেষ স্কোরই দেখছেন।']:['Scores refreshed.','স্কোর রিফ্রেশ হয়েছে।'])}
/* ---------- loading: at most once a minute, and only while someone is looking ---------- */
const looking=()=>document.visibilityState==='visible'&&($('#board')||$('#today')||$('#fixture'));
/* Phones freeze the app in the background and can leave a request that never ends. DB.read gives up after 12 seconds,
   and coming back to the app or tapping Refresh starts again. Only the newest try counts. */
async function load(){
 clearTimeout(timer);
 if(!looking())return;
 const wait=asked+55e3-now();
 if(busy||wait>0){timer=setTimeout(load,Math.max(wait,1e3));return}
 busy=true;asked=now();const mine=++turn;
 try{
  if(!DB)throw Error('No database');
  const data=await DB.read('score_board?select=key,data,checked_at');if(mine!==turn)return;
  const b=Object.fromEntries(data.map(r=>[r.key,r]));
  if(b.matches){const first=!board;board=b;state='';if($('#fixture')&&!going)details(!first);try{localStorage.setItem(KEY,JSON.stringify(b))}catch{}}else state='empty'}
 catch(e){if(mine!==turn)return;console.warn('Scores not loaded:',e.message);state=/^(42P01|PGRST205)$/.test(e.code||'')&&!board?'empty':'fail'}
 busy=false;draw();
 if(state==='fail')asked=now()-40e3;
 if(looking())timer=setTimeout(load,state==='fail'?15e3:6e4)}
document.addEventListener('visibilitychange',()=>{if(looking()){if(busy&&now()-asked>5e3)restart();draw();load();if($('#fixture')&&extraState!=='ok')details()}});
function restart(){turn++;busy=false;asked=0}
addEventListener('online',()=>{asked=0;load();if($('#fixture'))details()});
return{page,match,today,start(){more={};drawToday();load()}}}
