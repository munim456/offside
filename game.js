/* Seven Wins: build an eleven from past World Cup squads, then play seven matches with it,
   or one match against a friend's eleven in a room.
   SevenEngine holds the rules of the game and touches nothing on the page.
   SevenWins(app) draws it, using the helpers app.js passes in. */
const SevenEngine=(()=>{
/* Places on the pitch: G goalkeeper, L C R backs, b d wing-backs, M midfield, l r wide, S striker.
   Each one lists the position letters from squads.json that can play there. */
const FIT={G:'G',L:'LD',C:'CD',R:'RD',b:'LlDM',d:'RrDM',M:'caM',l:'lwMF',r:'rxMF',S:'sF'};
/* how much each place adds to attack and to defence */
const WEIGHT={G:[0,1.3],C:[.15,1.1],L:[.35,.9],R:[.35,.9],b:[.5,.7],d:[.5,.7],M:[.7,.6],l:[1,.25],r:[1,.25],S:[1.3,.1]};
const row=(s,y,gap)=>[...s].map((k,i,a)=>[k,50+(i-(a.length-1)/2)*(gap||(a.length>4?19:a.length>2?24:30)),y+(a.length>2&&i>0&&i<a.length-1?3:0)]);
const G=['G',50,91];
const FORM={
 '4-3-3':[G,...row('LCCR',71),...row('MMM',44,29),...row('lSr',15,31)],
 '4-4-2':[G,...row('LCCR',71),...row('lMMr',42),...row('SS',14)],
 '4-2-3-1':[G,...row('LCCR',73),...row('MM',54),...row('lMr',33,31),['S',50,12]],
 '4-2-4':[G,...row('LCCR',71),...row('MM',44),...row('lSSr',15)],
 '3-5-2':[G,...row('CCC',71,29),...row('bMMMd',42),...row('SS',14)],
 '5-3-2':[G,...row('bCCCd',69),...row('MMM',41,29),...row('SS',14)],
 '4-5-1':[G,...row('LCCR',71),...row('lMMMr',40),['S',50,13]],
 '3-4-3':[G,...row('CCC',71,29),...row('bMMd',44),...row('lSr',15,31)]};
const STYLE={def:[.84,.82],bal:[1,1],att:[1.17,1.2]}; // goals scored, goals let in
/* seven rounds, each with the range of opponents it draws from: 0 is the weakest squad, 1 the strongest */
const ROUNDS=[[.1,.5],[.25,.65],[.45,.8],[.6,.88],[.72,.95],[.82,.98],[.9,1]];
const EASE=.75;
const GROUP=3,NEED=4;
const fits=(kind,p)=>[...p[4]].some(c=>FIT[kind].includes(c));
/* xi: [[kind,player],...] */
function strength(xi){
 let a=0,d=0,wa=0,wd=0;
 for(const [k,p] of xi){const w=WEIGHT[k];a+=w[0]*p[5];wa+=w[0];d+=w[1]*p[5];wd+=w[1]}
 return{att:a/wa,def:d/wd,na:wa,nd:wd}}
const overall=xi=>Math.round(xi.reduce((s,x)=>s+x[1][5],0)/xi.length);
/* the best eleven a squad can put out, used for opponents */
function best(squad){
 const used=new Set,xi=[];
 for(const [k] of FORM['4-3-3']){
  const free=squad[2].filter(p=>!used.has(p)).sort((a,b)=>b[5]-a[5]),p=free.find(p=>fits(k,p))||free.find(p=>!p[4].includes('G'));
  used.add(p);xi.push([k,p])}
 return xi}
/* A drafted team mixes strong and weak squads, so past winners are eased towards the average to keep seven wins possible. */
const level=x=>74+(x-74)*EASE;
let cache=new WeakMap;
function ranked(squads){
 if(!cache.has(squads))cache.set(squads,squads.map((s,i)=>{const xi=best(s),q=strength(xi);return{i,xi,s:{att:level(q.att),def:level(q.def)},v:q.att+q.def}}).sort((a,b)=>a.v-b.v));
 return cache.get(squads)}
function poisson(m,rnd){let n=0,p=Math.exp(-m),s=p;const u=rnd();while(u>s&&n<12){n++;p*=m/n;s+=p}return n}
const pick=(a,w,rnd)=>{let r=rnd()*w.reduce((x,y)=>x+y,0);for(let i=0;i<a.length;i++)if((r-=w[i])<=0)return a[i];return a.at(-1)};
function scorers(xi,n,from,to,side,rnd){
 return Array.from({length:n},()=>{const x=pick(xi,xi.map(([k,p])=>k==='G'?0:WEIGHT[k][0]**1.6*Math.max(4,p[5]-60)),rnd);return[from+Math.floor(rnd()*(to-from+1)),side,x[1][1]]})}
/* First to lead when the other side cannot catch up: five kicks each, then one each. */
function shootout(keeper,other,rnd){
 const s=[0,0],n=[0,0],chance=[.75-(other-80)*.004,.75-(keeper-80)*.004];
 for(let i=0;;i++){
  const k=i%2;n[k]++;if(rnd()<chance[k])s[k]++;
  if(i<10){if(s[0]>s[1]+Math.max(0,5-n[1])||s[1]>s[0]+Math.max(0,5-n[0]))return s}
  else if(k&&s[0]!==s[1])return s;
  if(i===9&&s[0]!==s[1])return s}}
const BASE=1.32,SPREAD=10;
const std=strength(FORM['4-3-3'].map(([k])=>[k,[0,'','',0,'',80]]));
/* goals a side can expect: its attack against the other defence, and how both are set up */
const expect=(a,style,b,other)=>BASE*Math.exp((a.att-b.def)/SPREAD)*STYLE[style][0]*(a.na??std.na)/std.na*STYLE[other][1]*std.nd/(b.nd??std.nd);
/* f and g are the goals each side can expect in 90 minutes */
function play(f,g,us,them,knockout,rnd){
 const half=(m,from,to)=>{const x=poisson(f*m,rnd),y=poisson(g*m,rnd);return[x,y,[...scorers(us,x,from,to,0,rnd),...scorers(them,y,from,to,1,rnd)]]};
 let[x,y,goals]=half(1,1,90),extra=false,pens=null;
 if(knockout&&x===y){
  extra=true;const e=half(1/3,91,120);x+=e[0];y+=e[1];goals=goals.concat(e[2]);
  if(x===y)pens=shootout(us.find(z=>z[0]==='G')[1][5],them.find(z=>z[0]==='G')[1][5],rnd)}
 goals.sort((p,q)=>p[0]-q[0]);
 const d=pens?pens[0]-pens[1]:x-y;
 return{us:x,them:y,extra,pens,goals,res:d>0?'w':d<0?'l':'d'}}
const match=(us,style,foe,knockout,rnd)=>{const a=strength(us);return{foe:foe.i,...play(expect(a,style,foe.s,'bal'),expect(foe.s,'bal',a,style),us,foe.xi,knockout,rnd)}};
/* Two people's teams. The same seed gives the same match on both phones; swap shows it from the other side.
   Raise RULES below if anything in this engine changes, so two phones never play by different rules. */
function duel(a,b,seed,swap){
 const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const p=strength(a.xi),q=strength(b.xi),m=play(expect(p,a.style,q,b.style),expect(q,b.style,p,a.style),a.xi,b.xi,true,rnd);
 return swap?{...m,us:m.them,them:m.us,pens:m.pens&&[m.pens[1],m.pens[0]],goals:m.goals.map(([t,s,n])=>[t,1-s,n]),res:m.res==='w'?'l':'w'}:m}
/* The whole tournament. It stops after a lost knockout match, or after the group with fewer than four points. */
function tournament(squads,us,style,rnd=Math.random){
 const all=ranked(squads),met=new Set,run=[];
 for(let r=0;r<ROUNDS.length;r++){
  const [lo,hi]=ROUNDS[r];let foe;
  do foe=all[Math.floor((lo+rnd()*(hi-lo))*(all.length-1))];while(met.has(foe.i));met.add(foe.i);
  const m=match(us,style,foe,r>=GROUP,rnd);run.push(m);
  if(r===GROUP-1&&points(run)<NEED)break;
  if(r>=GROUP&&m.res==='l')break}
 return run}
const points=run=>run.slice(0,GROUP).reduce((s,m)=>s+(m.res==='w'?3:m.res==='d'?1:0),0);
const tally=run=>({w:run.filter(m=>m.res==='w').length,d:run.filter(m=>m.res==='d').length,l:run.filter(m=>m.res==='l').length,f:run.reduce((s,m)=>s+m.us,0),a:run.reduce((s,m)=>s+m.them,0)});
/* Draw a squad that has not come up yet and has someone for an open place. where narrows the choice. */
function draw(squads,open,picked,seen,where=()=>true,rnd=Math.random){
 const ok=squads.map((s,i)=>i).filter(i=>!seen.includes(i)&&where(squads[i],i)&&squads[i][2].some(p=>!picked.includes(p[0])&&open.some(k=>fits(k,p))));
 return ok.length?ok[Math.floor(rnd()*ok.length)]:-1}
return{FORM,STYLE,GROUP,NEED,fits,strength,overall,tournament,duel,points,tally,draw}})();
/* Anyone can play. me gives the id of the account that is logged in, or nothing; only the leaderboard needs one.
   join opens the log in or sign up page and comes back here afterwards. */
function SevenWins({$,t,num,panel,toast,img,DB,me,join}){
const E=SevenEngine,KEY='offside-seven',DATA=2,RULES=4,ROLLS=3;
/* Raise DATA when the squads or the order of players in squads.json change: saved teams point into it.
   Raise RULES when that, a rating or the engine above changes, so two phones never work out a match differently. */
const $app=()=>$('#app'),here=()=>location.hash==='#game',calm=Art.calm,buzz=n=>{try{navigator.vibrate?.(n)}catch{}};
const PLACE={G:['Goalkeeper','গোলকিপার'],L:['Left back','লেফট ব্যাক'],C:['Centre back','সেন্টার ব্যাক'],R:['Right back','রাইট ব্যাক'],b:['Left wing-back','লেফট উইং-ব্যাক'],d:['Right wing-back','রাইট উইং-ব্যাক'],M:['Midfield','মিডফিল্ড'],l:['Left wing','লেফট উইং'],r:['Right wing','রাইট উইং'],S:['Striker','স্ট্রাইকার']};
const LINES=[['Goalkeepers','গোলকিপার','G'],['Defenders','ডিফেন্ডার','DCLR'],['Midfielders','মিডফিল্ডার','Mcalr'],['Attackers','আক্রমণভাগ','Fswx']];
const STYLES={def:['Defensive','রক্ষণাত্মক'],bal:['Balanced','ভারসাম্যপূর্ণ'],att:['Attacking','আক্রমণাত্মক']};
const ROUND=[['Group match 1','গ্রুপ ম্যাচ ১'],['Group match 2','গ্রুপ ম্যাচ ২'],['Group match 3','গ্রুপ ম্যাচ ৩'],['Round of 16','শেষ ষোলো'],['Quarter-final','কোয়ার্টার ফাইনাল'],['Semi-final','সেমিফাইনাল'],['Final','ফাইনাল']];
const TEAM={'Algeria':'আলজেরিয়া','Angola':'অ্যাঙ্গোলা','Argentina':'আর্জেন্টিনা','Australia':'অস্ট্রেলিয়া','Austria':'অস্ট্রিয়া','Belgium':'বেলজিয়াম','Bolivia':'বলিভিয়া','Bosnia and Herzegovina':'বসনিয়া ও হার্জেগোভিনা','Brazil':'ব্রাজিল','Bulgaria':'বুলগেরিয়া','Cameroon':'ক্যামেরুন','Canada':'কানাডা','Chile':'চিলি','China':'চীন','Colombia':'কলম্বিয়া','Costa Rica':'কোস্টারিকা','Cape Verde':'কেপ ভার্দে','Curaçao':'কুরাসাও','DR Congo':'কঙ্গো গণপ্রজাতন্ত্র','Jordan':'জর্ডান','Uzbekistan':'উজবেকিস্তান','Croatia':'ক্রোয়েশিয়া','Czech Republic':'চেক প্রজাতন্ত্র','Czechoslovakia':'চেকোস্লোভাকিয়া','Denmark':'ডেনমার্ক','East Germany':'পূর্ব জার্মানি','Ecuador':'ইকুয়েডর','Egypt':'মিশর','El Salvador':'এল সালভাদর','England':'ইংল্যান্ড','France':'ফ্রান্স','Germany':'জার্মানি','Ghana':'ঘানা','Greece':'গ্রিস','Haiti':'হাইতি','Honduras':'হন্ডুরাস','Hungary':'হাঙ্গেরি','Iceland':'আইসল্যান্ড','Iran':'ইরান','Iraq':'ইরাক','Israel':'ইসরায়েল','Italy':'ইতালি','Ivory Coast':'আইভরি কোস্ট','Jamaica':'জ্যামাইকা','Japan':'জাপান','Kuwait':'কুয়েত','Mexico':'মেক্সিকো','Morocco':'মরক্কো','Netherlands':'নেদারল্যান্ডস','New Zealand':'নিউজিল্যান্ড','Nigeria':'নাইজেরিয়া','North Korea':'উত্তর কোরিয়া','Northern Ireland':'উত্তর আয়ারল্যান্ড','Norway':'নরওয়ে','Panama':'পানামা','Paraguay':'প্যারাগুয়ে','Peru':'পেরু','Poland':'পোল্যান্ড','Portugal':'পর্তুগাল','Qatar':'কাতার','Republic of Ireland':'আয়ারল্যান্ড প্রজাতন্ত্র','Romania':'রোমানিয়া','Russia':'রাশিয়া','Saudi Arabia':'সৌদি আরব','Scotland':'স্কটল্যান্ড','Senegal':'সেনেগাল','Serbia':'সার্বিয়া','Serbia and Montenegro':'সার্বিয়া ও মন্টেনেগ্রো','Slovakia':'স্লোভাকিয়া','Slovenia':'স্লোভেনিয়া','South Africa':'দক্ষিণ আফ্রিকা','South Korea':'দক্ষিণ কোরিয়া','Soviet Union':'সোভিয়েত ইউনিয়ন','Spain':'স্পেন','Sweden':'সুইডেন','Switzerland':'সুইজারল্যান্ড','Togo':'টোগো','Trinidad and Tobago':'ত্রিনিদাদ ও টোবাগো','Tunisia':'তিউনিসিয়া','Turkey':'তুরস্ক','Ukraine':'ইউক্রেন','United Arab Emirates':'সংযুক্ত আরব আমিরাত','United States':'যুক্তরাষ্ট্র','Uruguay':'উরুগুয়ে','Wales':'ওয়েলস','West Germany':'পশ্চিম জার্মানি','Yugoslavia':'যুগোস্লাভিয়া','Zaire':'জাইর'};
/* ---------- saved game: stays on this device ---------- */
const blank=()=>({f:'4-3-3',style:'bal',hide:0,on:0,xi:Array(11).fill(null),seen:[],now:-1,re:ROLLS,run:null,shown:0,sent:0});
let g=blank(),bestRun=null,squads=null,failed=false,hold=null,timer=0,rolling=false;
try{const s=JSON.parse(localStorage.getItem(KEY));if(s){bestRun=s.best||null;if(s.v===DATA)g={...g,...s.g}}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({v:DATA,g,best:bestRun}))}catch{}};
let loading=null;
const load=()=>loading??=fetch('squads.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(d=>{squads=d.squads;failed=false}).catch(e=>{console.warn('Squads did not load:',e.message);loading=null;failed=true}).then(()=>{if(here())page()});
/* ---------- helpers ---------- */
const slots=()=>E.FORM[g.f];
const who=x=>squads[x[0]][2][x[1]];
const team=i=>t([squads[i][0],TEAM[squads[i][0]]??squads[i][0]]),named=i=>`${team(i)} ${num(squads[i][1])}`;
const full=p=>[p[2],p[1]].filter(Boolean).join(' ');
const filled=()=>g.xi.filter(Boolean).length,ids=()=>g.xi.filter(Boolean).map(x=>who(x)[0]);
const open=p=>slots().map((s,i)=>i).filter(i=>!g.xi[i]&&(!p||E.fits(slots()[i][0],p)));
const eleven=()=>slots().map((s,i)=>[s[0],who(g.xi[i])]);
let away=false; // the friend's team wears blue, as in the match
const shirt=(n,c)=>n===undefined?`<i class="kit empty"><svg viewBox="0 0 40 36" aria-hidden="true"><path d="M13 2C15 5.5 25 5.5 27 2L38 7.5 34.5 16 30.5 14.5V34H9.5V14.5L5.5 16 2 7.5Z"/><path class="plus" d="M20 14v10M15 19h10"/></svg></i>`:`<i class="kit">${img(!c===!away?'shirtus':'shirtgk','',132)}<em>${n?num(n):''}</em></i>`;
/* places the held player could go: an open place, or a swap where both players fit */
function targets(){
 if(!hold)return[];
 if(hold.from===undefined)return open(who(hold.x));
 const p=who(g.xi[hold.from]),k=slots()[hold.from][0];
 return slots().map((s,i)=>i).filter(i=>i!==hold.from&&E.fits(slots()[i][0],p)&&(!g.xi[i]||E.fits(k,who(g.xi[i]))))}
function field(live){
 const glow=live?targets():[];
 return `<div class="xi${hold?' choosing':''}">${slots().map(([k,x,y],i)=>{
  const p=g.xi[i]&&squads&&who(g.xi[i]),on=glow.includes(i),held=hold?.from===i;
  const label=p?`${full(p)}, ${t(PLACE[k])}`:`${t(PLACE[k])}, ${t(['open','খালি'])}`;
  const [px,py]=Art.pct('full',x*.68,y*1.02+3);return `<button style="--x:${px};--y:${py};--w:${slots().filter(s=>Math.abs(s[2]-y)<4).length>3?19.5:25}%" class="${p?'in':'gap'}${on?' glow':''}${held?' held':''}" data-x="slot" data-i="${i}" aria-label="${label}"${live&&(p||on)?'':' disabled'}>${shirt(p?p[3]||0:undefined,k==='G'?'gk':'')}<span${p&&p[1].length>8?' class="long"':''}>${p?p[1]:t(PLACE[k])}</span>${p&&!g.hide?`<b>${num(p[5])}</b>`:''}</button>`}).join('')}</div>`}
const seg=(o,d,v)=>`<div class="seg">${Object.entries(o).map(([k,w])=>`<button data-x="${d}" data-v="${k}" aria-pressed="${k===String(v)}">${t(w)}</button>`).join('')}</div>`;
const credit=()=>`<p class="fine">${t(['Squads come from the','দলের তথ্য এসেছে'])} <a href="https://www.github.com/jfjelstul/worldcup">Fjelstul World Cup Database</a> ${t(['','থেকে'])} (1970–2022, © 2023 Joshua C. Fjelstul, Ph.D., <a href="https://creativecommons.org/licenses/by-sa/4.0/legalcode">CC BY-SA 4.0</a>), ${t(['the','আর'])} <a href="https://github.com/mominullptr/FIFA-World-Cup-2026-Dataset">FIFA World Cup 2026 Dataset</a> ${t(['and','ও'])} <a href="https://github.com/openfootball/worldcup.json">openfootball</a> (2026)${t(['. We adapted it for this game: men’s squads from 1970 to 2026, players who got on the pitch. The ratings are our own. They count what a player did at that World Cup, and keep the great names of the time strong, using career awards listed on Wikipedia (CC BY-SA 4.0). This game is not connected with FIFA or any team.',' থেকে। এই গেমের জন্য বদলানো হয়েছে: ১৯৭০ থেকে ২০২৬ পর্যন্ত পুরুষ দল, যারা মাঠে নেমেছেন। রেটিং আমাদের নিজস্ব। এতে ওই বিশ্বকাপের খেলা ধরা হয়, আর উইকিপিডিয়ায় থাকা ক্যারিয়ারের পুরস্কার (CC BY-SA 4.0) দেখে সে সময়ের বড় তারকাদের রেটিং উঁচু রাখা হয়। ফিফা বা কোনো দলের সঙ্গে এই গেমের সম্পর্ক নেই।'])}</p>`;
const record=c=>`${num(c.w)}–${num(c.l)}`;
/* ---------- screens ---------- */
function page(){
 clearTimeout(timer);mine();
 if(!squads){
  $app().innerHTML=`<section class="band"><h1>${t(['Win all seven','সাতে সাত'])}</h1><p class="lead" role="status">${failed?t(['The squads could not load. Check your internet and try again.','দলগুলো লোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।']):t(['Getting the squads ready…','দল তৈরি হচ্ছে…'])}</p>${failed?`<button class="btn" data-x="retry" style="margin-top:16px">${t(['Try again','আবার চেষ্টা করুন'])}</button>`:''}</section>`;
  if(!failed)load();return}
 if(!room&&asking)ask();else if(room?.mine)versus();else if(g.run)campaign();else if(g.on)build();else setup();
 if(filled()===11)post();
 $('#where').textContent=$('#app h1').textContent}
function setup(){
 $app().innerHTML=`<section class="band">${roomCard()}<h1>${room?t(['Build a team to beat your friend','বন্ধুকে হারানোর দল গড়ুন']):t(['Win all seven','সাতে সাত'])}</h1><p class="lead">${t(['Draw a past World Cup squad, take one player, and repeat until you have eleven.','পুরোনো বিশ্বকাপের একটি দল তুলুন, একজন খেলোয়াড় নিন। এগারো জন না হওয়া পর্যন্ত চালিয়ে যান।'])} ${room?t(['Then send your team to the room.','তারপর দলটি রুমে পাঠান।']):t(['Then see if your team can win all seven matches.','তারপর দেখুন আপনার দল সাতটি ম্যাচই জেতে কি না।'])}</p>
 <div class="seven"><div>${field()}</div><div class="ctl">
 ${bestRun?`<p class="bestrun"><b>${record(bestRun)}</b>${t(['Your best run: wins and losses','আপনার সেরা ফল: জয় ও হার'])}</p>`:''}
 <fieldset><legend>${t(['Formation','ফরমেশন'])}</legend>${seg(Object.fromEntries(Object.keys(E.FORM).map(f=>[f,[f,num(f)]])),'f',g.f)}</fieldset>
 <fieldset><legend>${t(['How your team plays','দল কীভাবে খেলবে'])}</legend>${seg(STYLES,'style',g.style)}</fieldset>
 <fieldset><legend>${t(['Player ratings','খেলোয়াড়দের রেটিং'])}</legend>${seg({0:['Show them','দেখান'],1:['Hide them (harder)','লুকান (কঠিন)']},'hide',g.hide)}</fieldset>
 <button class="btn" data-x="start">${t(['Start building','দল গড়া শুরু করুন'])}</button></div></div></section>
 ${room||!DB?'':`<section class="band"><div class="friend"><div><h2>${t(['Leaderboard','লিডারবোর্ড'])}</h2><p>${t(['See who has built the strongest team, and where you stand.','কার দল সবচেয়ে শক্তিশালী আর আপনি কত নম্বরে, দেখুন।'])}</p></div><button class="btn line" data-x="board">${t(['See the leaderboard','লিডারবোর্ড দেখুন'])}</button></div></section>`}
 ${room?'':`<section class="band"><div class="friend"><div><h2>${t(['Play a friend','বন্ধুর সঙ্গে খেলুন'])}</h2><p>${t(['Open a room, send the code, and see whose eleven wins.','একটি রুম খুলুন, কোড পাঠান, দেখুন কার একাদশ জেতে।'])}</p></div>${friendly()}</div></section>`}
 <section class="band"><h2>${t(['How it works','যেভাবে খেলবেন'])}</h2>${`<ul class="facts how7">${[
 ['Not happy with a squad? You get three rolls for every pick, right up to the last player. Each one swaps the country or the year.','দল পছন্দ হয়নি? প্রতিটি খেলোয়াড় নেওয়ার সময় তিনবার করে বদলাতে পারবেন, শেষ জন পর্যন্ত। প্রতিবার দেশ অথবা সাল বদলায়।'],
 ['A player can only go where he played at the World Cup. For older squads we often know only defence, midfield or attack.','খেলোয়াড় বিশ্বকাপে যেখানে খেলেছেন, শুধু সেখানেই বসবেন। পুরোনো দলের ক্ষেত্রে অনেক সময় শুধু রক্ষণ, মাঝমাঠ বা আক্রমণ জানা যায়।'],
 ['Three group matches come first. You need four points: three for a win, one for a draw.','প্রথমে তিনটি গ্রুপ ম্যাচ। চার পয়েন্ট লাগবে: জিতলে তিন, ড্র করলে এক।'],
 ['Then four knockout matches. Lose one and you are out. A level match goes to extra time, then penalties.','এরপর চারটি নকআউট ম্যাচ। একটিতে হারলেই বিদায়। সমতা থাকলে অতিরিক্ত সময়, তারপর পেনাল্টি।'],
 ['Log in, and your strongest team goes on the leaderboard with your shirt name and number. Total team strength is the ratings of your 11 players added together.','লগ ইন করলে আপনার সবচেয়ে শক্তিশালী দল লিডারবোর্ডে যায়, সঙ্গে থাকে জার্সির নাম ও নম্বর। ১১ জনের রেটিং যোগ করলে দলের মোট শক্তি হয়।'],
 ['Your attack is compared with their defence, and theirs with yours. Luck decides the rest.','আপনার আক্রমণ তাদের রক্ষণের সঙ্গে, আর তাদের আক্রমণ আপনার রক্ষণের সঙ্গে মেলানো হয়। বাকিটা ভাগ্য।']].map(x=>`<li>${t(x)}</li>`).join('')}</ul>`}${credit()}</section>`}
function build(){
 const n=filled(),done=n===11;
 let act;
 if(done){
  const s=E.strength(eleven());
  act=`<h2>${t(['Your eleven is ready','আপনার একাদশ তৈরি'])}</h2><p class="total"><b>${num(total())}</b>${t(['Total team strength','দলের মোট শক্তি'])}</p>${g.hide?'':`<dl class="power"><div><dt>${t(['Attack','আক্রমণ'])}</dt><dd>${num(Math.round(s.att))}</dd></div><div><dt>${t(['Defence','রক্ষণ'])}</dt><dd>${num(Math.round(s.def))}</dd></div><div><dt>${t(['Overall','সব মিলিয়ে'])}</dt><dd>${num(E.overall(eleven()))}</dd></div></dl>`}${room?`<button class="btn" data-x="send">${t(['Send my team to the room','আমার দল রুমে পাঠান'])}</button><p class="tip">${t(['You cannot change it after that.','এরপর আর বদলানো যাবে না।'])}</p>`:`<button class="btn" data-x="play">${t(['Start the tournament','টুর্নামেন্ট শুরু করুন'])}</button>${friendly('line')}`}${boardLink()}`}
 else if(hold&&hold.from===undefined)act=`<h2>${full(who(hold.x))}</h2><p>${t(['Tap a glowing place on the pitch.','মাঠের জ্বলজ্বলে একটি জায়গায় ট্যাপ করুন।'])}</p><button class="btn line" data-x="squad">${t(['Pick someone else','অন্য কাউকে নিন'])}</button>`;
 else if(g.now>=0)act=`<div class="drawn"><div><p><b>${team(g.now)}</b><span>${num(squads[g.now][1])}</span></p></div></div><button class="btn" data-x="squad">${t(['Pick a player','খেলোয়াড় বেছে নিন'])}</button>`;
 else act=`<div class="drawn wait" id="reel" aria-hidden="true"><div><p><b>${t(['Which squad is next?','এবার কোন দল?'])}</b><span>${num(1970)}–${num(2026)}</span></p></div></div><button class="btn" data-x="draw">${n?t(['Draw the next squad','পরের দল তুলুন']):t(['Draw a squad','একটি দল তুলুন'])}</button>`;
 const tip=hold?.from!==undefined?(targets().length?t(['Tap a glowing place to move him there.','তাঁকে সরাতে জ্বলজ্বলে জায়গায় ট্যাপ করুন।']):t(['He has nowhere else to go right now.','এখন তাঁর আর কোথাও যাওয়ার জায়গা নেই।'])):n?t(['Tap a player on the pitch to move him.','কাউকে সরাতে মাঠে তাঁর ওপর ট্যাপ করুন।']):'';
 $app().innerHTML=`<section class="band draft">${roomCard()}<h1>${t(['Build your eleven','একাদশ গড়ুন'])}</h1><div class="seven"><div>${field(true)}</div><div class="ctl">
 <div class="act"><p class="count" role="status">${t([`${n} of 11 players`,`${num(11)} জনের মধ্যে ${num(n)} জন`])}</p>${act}${tip?`<p class="tip">${tip}</p>`:''}</div>
 <button class="quiet" data-x="reset">${t(['Start over','নতুন করে শুরু'])}</button></div></div></section>`}
function list(){
 const s=squads[g.now],took=ids(),names=k=>[...new Set(open(k).map(i=>t(PLACE[slots()[i][0]])))];
 const can=p=>!took.includes(p[0])&&open(p).length>0;
 const groups=LINES.map(l=>[l,s[2].map((p,i)=>({p,i})).filter(({p})=>LINES.find(m=>[...p[4]].some(c=>m[2].includes(c)))===l).sort((a,b)=>can(b.p)-can(a.p)||(g.hide?a.p[3]-b.p[3]:b.p[5]-a.p[5]))]).filter(x=>x[1].length).sort((a,b)=>can(b[1][0].p)-can(a[1][0].p));
 const others=w=>E.draw(squads,open().map(i=>slots()[i][0]),took,[...g.seen,g.now],w)>=0;
 const land=x=>x[1]===s[1],age=x=>x[0]===s[0];
 panel(t(['Your draw','আপনার দল']),named(g.now),`<div class="redraw"><p>${g.re?t([`Rolls left for this pick: ${g.re}`,`এই খেলোয়াড়ের জন্য আর ${num(g.re)} বার বদলানো যাবে`]):t(['No rolls left for this pick. You get three more for the next one.','এবার আর বদলানো যাবে না। পরের খেলোয়াড়ের জন্য আবার তিনবার পাবেন।'])}</p><button class="btn line" data-x="re" data-v="land"${g.re&&others(land)?'':' disabled'}>${t(['Other country','অন্য দেশ'])}</button><button class="btn line" data-x="re" data-v="age"${g.re&&others(age)?'':' disabled'}>${t(['Other year','অন্য সাল'])}</button></div>
 ${groups.map(([l,ps])=>`<div class="line"><h3>${t(l)}</h3><div class="list">${ps.map(({p,i})=>{const free=!took.includes(p[0]),to=free?names(p):[];
  return `<button data-x="take" data-i="${i}"${to.length?'':' disabled'}><i>${p[3]?num(p[3]):''}</i><span>${full(p)}<small>${to.length?to.join(', '):free?t(['No open place','খালি জায়গা নেই']):t(['Already in your team','আপনার দলে আছেন'])}</small></span>${g.hide?'':`<b style="--p:${p[5]}">${num(p[5])}</b>`}</button>`}).join('')}</div></div>`).join('')}`)}
/* goals of one match, for the opened row */
const goalList=(m,s)=>{const by=new Map;for(const [min,side,n] of m.goals)if(side===s)by.set(n,[...by.get(n)||[],min]);return[...by].map(([n,a])=>`<li>${n} ${a.map(x=>num(x)+'′').join(', ')}</li>`).join('')};
function campaign(){
 const run=g.run,n=g.shown,done=n>=run.length,c=E.tally(run.slice(0,n));
 const rows=run.slice(0,n).map((m,i)=>`<li${i===n-1?' class="new7"':''}><details><summary><span><small>${t(ROUND[i])}</small>${named(m.foe)}</span><b class="${m.res}">${num(m.us)}–${num(m.them)}</b></summary><div class="goals">${m.goals.length?`<div><h4>${t(['Your team','আপনার দল'])}</h4><ul>${goalList(m,0)||'<li>–</li>'}</ul></div><div><h4>${team(m.foe)}</h4><ul>${goalList(m,1)||'<li>–</li>'}</ul></div>`:`<p>${t(['No goals.','কোনো গোল হয়নি।'])}</p>`}${m.extra?`<p>${m.pens?t([`After extra time. Penalties: ${m.pens[0]}–${m.pens[1]}`,`অতিরিক্ত সময়ের পর। পেনাল্টি: ${num(m.pens[0])}–${num(m.pens[1])}`]):t(['After extra time.','অতিরিক্ত সময়ের পর।'])}</p>`:''}</div></details><em class="${m.res}">${m.res==='w'?(m.pens?t(['Won on penalties','পেনাল্টিতে জয়']):t(['Won','জয়'])):m.res==='l'?(m.pens?t(['Lost on penalties','পেনাল্টিতে হার']):t(['Lost','হার'])):t(['Draw','ড্র'])}</em></li>`).join('');
 let end='';
 if(done){
  const top=new Map;for(const m of run)for(const x of m.goals)if(!x[1])top.set(x[2],(top.get(x[2])||0)+1);
  const [star,k]=[...top].sort((a,b)=>b[1]-a[1])[0]||[];
  const line=c.w===7?['Seven wins out of seven. Your team are world champions.','সাতে সাত। আপনার দল বিশ্বচ্যাম্পিয়ন।']:run.length===7&&run[6].res==='w'?['World champions, but not seven out of seven.','বিশ্বচ্যাম্পিয়ন, তবে সাতে সাত হলো না।']:run.length===3?[`Out in the group with ${E.points(run)} point${E.points(run)===1?'':'s'}. You needed four.`,`গ্রুপেই বিদায়, পয়েন্ট ${num(E.points(run))}। চার দরকার ছিল।`]:[`Out in the ${['round of 16','quarter-final','semi-final','final'][run.length-4]}.`,`${ROUND[run.length-1][1]} থেকে বিদায়।`];
  const cup=run.length===7&&run[6].res==='w';
  end=`<div class="final${cup?' gold':''}">${img(cup?'trophy':'referee')}<strong>${record(c)}</strong><div><h2>${t(line)}</h2><p>${t([`${c.w} won, ${c.d} drawn, ${c.l} lost. Goals ${c.f}–${c.a}.`,`${num(c.w)} জয়, ${num(c.d)} ড্র, ${num(c.l)} হার। গোল ${num(c.f)}–${num(c.a)}।`])}${star?' '+t([`Top scorer: ${star}, ${k}.`,`সর্বোচ্চ গোলদাতা: ${star}, ${num(k)}টি।`]):''} ${t([`Team rating ${E.overall(eleven())}.`,`দলের রেটিং ${num(E.overall(eleven()))}।`])}</p></div></div><div class="row"><button class="btn" data-x="again">${t(['Build a new team','নতুন দল গড়ুন'])}</button>${friendly('line')}<button class="btn line" data-x="share">${t(['Share result','ফল শেয়ার করুন'])}</button></div>${boardLink()}`}
 $app().innerHTML=`<section class="band"><h1>${t(['Your tournament','আপনার টুর্নামেন্ট'])}</h1><div class="seven run"><div class="ctl">${done?end:match(t(ROUND[n]),named(run[n].foe),`<button class="btn line" data-x="skip">${t(['Show all results','সব ফল দেখুন'])}</button>`)}${n?`<ol class="list games">${rows}</ol>`:''}</div><div>${field()}</div></div>${done?credit():''}</section>`;
 if(!done){fresh7=run;kickoff(run[n],()=>g.run===run,()=>step(n+1))}else if(run===fresh7){fresh7=null;if(!calm())$('.final img').animate({scale:[.4,1.08,1],rotate:['-14deg','4deg','0deg'],opacity:[0,1,1]},{duration:700,easing:'ease-out'});if(run.length===7&&run[6].res==='w')Art.confetti()}}
/* ---------- a match, played live ---------- */
let fresh7=null;
const match=(title,foe,foot)=>`<div class="live"><div class="shot"><canvas aria-hidden="true"></canvas><strong id="shout" aria-hidden="true"></strong></div>
 <div class="board"><p>${title}</p><div><span>${img('shirtus','',132)}${t(['Your team','আপনার দল'])}</span><b id="score">${num(0)}–${num(0)}</b><span>${img('shirtgk','',132)}${foe}</span></div><div class="clock"><i id="bar"></i></div><small id="min" role="status"></small></div>
 ${foot}</div>`;
/* Goals happen at their real minute. The clock waits while each one is shown. */
function kickoff(m,still,then){
 const end=m.extra?120:90,go=()=>{if(here()&&still())then()};
 if(calm()){const c=$('.shot canvas');Art.stage(c,'scene',F=>(crowd(F,0),false));$('#score').textContent=`${num(m.us)}–${num(m.them)}`;$('#min').textContent=t(['Full time','খেলা শেষ']);timer=setTimeout(go,1800);return}
 const PLAY=2.3,SHOW=1.35,cues=m.goals.map((x,i)=>({at:x[0]/end*PLAY+i*SHOW,x})),len=PLAY+cues.length*SHOW,last=m.pens?1.5:.8;let us=0,them=0,said=-1,over=false;
 const put=(id,v)=>{const e=$(id);if(e&&e.textContent!==v)e.textContent=v};
 Art.stage($('.shot canvas'),'scene',(F,s)=>{
  if(over)return false;
  const i=cues.findIndex(c=>s>=c.at&&s<c.at+SHOW),before=cues.filter(c=>s>=c.at+SHOW).length;
  const run=i>=0?cues[i].at-i*SHOW:s-before*SHOW,min=Math.min(end,Math.floor(run/PLAY*end));
  if(i>=0){
   const k=s-cues[i].at,x=cues[i].x;shot(F,k,x[1],i,s);
   if(k>.62&&said<i){said=i;x[1]?them++:us++;put('#score',`${num(us)}–${num(them)}`);$('#score').animate({scale:[1.45,1]},{duration:380,easing:'ease-out'});
    const e=$('#shout');e.className=x[1]?'theirs':'';e.textContent=`${t(['Goal!','গোল!'])} ${x[2]}`;e.animate({opacity:[0,1,1,0],scale:[.7,1,1,1],offset:[0,.16,.8,1]},{duration:950});if(!x[1])buzz(18)}}
  else crowd(F,s);
  const bar=$('#bar');if(bar)bar.style.scale=`${Math.min(1,run/PLAY)} 1`;
  put('#min',s<len?`${num(min)}′`:m.pens?t([`Penalties: ${m.pens[0]}–${m.pens[1]}`,`পেনাল্টি: ${num(m.pens[0])}–${num(m.pens[1])}`]):t(['Full time','খেলা শেষ']));
  if(s>len+last){over=true;go();return false}},true)}
/* open play: a move being passed about in front of the box */
const HOME=[[18,30],[33,36],[50,29],[27,19],[43,17]],AWAY=[[34,2],[22,15],[31,13],[41,12],[49,20],[36,25]];
function crowd(F,s){
 const T=.62,n=Math.floor(s/T),k=Art.ease(Math.min(1,(s-n*T)/.5)),to=[1,0,3,1,4,2],w=i=>[HOME[i][0]+Math.sin(s*1.3+i*2)*2.4,HOME[i][1]+Math.cos(s*1.1+i)*1.8];
 HOME.forEach((_,i)=>{const dx=Math.cos(s*1.3+i*2),dy=-Math.sin(s*1.1+i);F.run('us',...w(i),dx,dy,s*5+i)});
 AWAY.forEach((p,i)=>i?F.man(i%2?'them_ready':'them_stand180',p[0]+Math.sin(s*1.2+i)*1.8,p[1],{flip:i%2}):F.man('gk_ready',p[0]+Math.sin(s*2)*1.2,p[1]));
 const a=w(to[n%6]),b=w(to[(n+1)%6]);F.ball(Art.mix(a[0],b[0],k),Art.mix(a[1],b[1],k)-1.4,0,s*22,b[0]-a[0],b[1]-a[1])}
/* one goal, k seconds in. Both sides shoot at the goal in the picture. */
function shot(F,k,side,i,s){
 const left=i%2?1:-1,from=[34+left*11,23],hit=[34-left*2.5,-2],f=Art.clamp((k-.28)/.34),run=Math.min(1,k/.28);
 const kit=side?'them':'us',x=from[0],y=from[1]+3*(1-run);
 if(k<.24)F.run(kit,x,y,-left*.01,-1,k*12);else side?F.run('them',x,y,0,-1,2):F.man(k<.5?'us_kick0':'us_cheer',x,y);
 F.man(k>.36?'gk_dive':'gk_ready',34-left*3*Art.out(Art.clamp((k-.36)/.3)),1,{flip:left<0,z:k>.36?Math.sin(Math.PI*Art.clamp((k-.36)/.45))*1.5:0});
 const o=side?'us_stand0':'them_stand180';F.man(o,34-left*8,14);F.man(o,34+left*5,12);
 side||F.man(k>.62?'us_cheer':'us_stand0',34-left*13,24);
 F.ball(Art.mix(x,hit[0],f),Art.mix(from[1]-1.6,hit[1],f),f<1?7*f*(1-f)+f*2:Math.max(0,2-(k-.62)*9),f*30,hit[0]-x,-22)}
/* keeps keyboard focus, open rows and scroll position when the screen is drawn again */
function redraw(sel){page();const e=sel&&$(sel);if(!e)return;e.focus({preventScroll:true});if(e.closest('.act'))e.scrollIntoView({block:'nearest'})}
function step(n){
 g.shown=n;
 const done=n>=g.run.length;
 if(done){const c=E.tally(g.run),v=c=>c.w*1e4-c.l*1e3+(c.f-c.a);if(!bestRun||v(c)>v(bestRun))bestRun=c}
 if(done)fresh7=g.run;keep();const was=[...document.querySelectorAll('.games details')].map(d=>d.open),f=document.activeElement?.closest?.('#app')&&document.activeElement.dataset.x;
 page();document.querySelectorAll('.games details').forEach((d,i)=>d.open=!!was[i]);
 if(done){scrollTo(0,0);if(f)$('[data-x=again]').focus({preventScroll:true})}
 else{if(f)$(`[data-x=${f}]`)?.focus({preventScroll:true})}}
/* ---------- leaderboard ----------
   People who are logged in have a finished eleven sent once, by its places in squads.json; g.sent is the account it went to. The database adds up the strength and keeps each player's best. */
const total=()=>eleven().reduce((s,x)=>s+x[1][5],0);
let board=null,owner='',posting=false;
const mine=()=>{const id=me()||'';if(id!==owner){owner=id;board=null}return id}; // never show one account's place to another
const nth=n=>{const e=n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th';return n+e};
const stand=()=>!mine()?t(['Log in to put this team on the leaderboard. You can play without an account.','এই দল লিডারবোর্ডে তুলতে লগ ইন করুন। খেলতে অ্যাকাউন্ট লাগে না।']):g.sent===owner&&board?.me?t([`Your best team is ${nth(board.me.place)} of ${board.players} on the leaderboard, with ${board.me.strength}.`,`লিডারবোর্ডে ${num(board.players)} জনের মধ্যে আপনার সেরা দল ${num(board.me.place)} নম্বরে, শক্তি ${num(board.me.strength)}।`]):'';
const joinUp=()=>`<div class="join7"><button class="btn line" data-x="join" data-v="login">${t(['Log in','লগ ইন'])}</button><button class="btn line" data-x="join" data-v="signup">${t(['Create an account','অ্যাকাউন্ট খুলুন'])}</button></div>`;
/* logging in to another account would leave the room, so visitors in a room are not asked */
const boardLink=()=>!DB||room&&!mine()?'':`<p class="tip" id="stand" role="status">${stand()}</p>${mine()?'':joinUp()}<button class="btn line" data-x="board">${t(['See the leaderboard','লিডারবোর্ড দেখুন'])}</button>`;
async function post(){
 const id=mine(),team=g;
 if(!DB||!id||posting||(g.sent===id&&board))return;
 posting=true;
 try{const r=g.sent===id?await DB.board('get'):await DB.board('send',{team:{f:g.f,xi:g.xi}});if(mine()!==id)return;board=r;if(g===team){g.sent=id;keep()}}
 catch(e){console.warn('Leaderboard:',e.message);const s=$('#stand');if(s)s.textContent=t(['The leaderboard could not be reached. Your team will be sent next time you open this page.','লিডারবোর্ডে যুক্ত হওয়া যায়নি। পরের বার এই পাতা খুললে আপনার দল পাঠানো হবে।'])}
 finally{posting=false}
 const s=$('#stand');if(s&&board&&g===team&&g.sent===id)s.textContent=stand()}
const clean=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function showBoard(){
 const title=t(['Strongest teams','সবচেয়ে শক্তিশালী দল']),open=body=>panel(t(['Leaderboard','লিডারবোর্ড']),title,`<div class="board7">${body}</div>`);
 if(!mine())return open(`<p>${t(['Log in to see who has built the strongest team, and to put your own name on the list. It is free, and you can play without an account.','কার দল সবচেয়ে শক্তিশালী তা দেখতে আর তালিকায় নিজের নাম তুলতে লগ ইন করুন। এটি ফ্রি, আর খেলতে অ্যাকাউন্ট লাগে না।'])}</p>${joinUp()}<p class="fine">${t(['Other players see your shirt name, shirt number and strength, never your email.','অন্যরা আপনার জার্সির নাম, নম্বর আর শক্তি দেখেন, ইমেইল কখনো নয়।'])}</p>`);
 const id=owner;open(`<p role="status">${t(['Getting the leaderboard…','লিডারবোর্ড আসছে…'])}</p>`);
 try{const r=await DB.board('get');if(mine()!==id)return;board=r}catch(e){console.warn('Leaderboard:',e.message);const b=$('#dlg[open] .board7');if(b)b.innerHTML=`<p role="alert">${t(LOST)}</p><button class="btn" data-x="board">${t(['Try again','আবার চেষ্টা করুন'])}</button>`;return}
 flag='';list7()}
/* the list itself; flag is the row whose name is being reported */
let flag='';
const say7=m=>{const s=$('#dlg .ask7 p')||$('#dlg .board7>p');if(s){s.setAttribute('role','status');s.textContent=t(m)}};
function list7(){
 if(!$('#dlg[open] .board7'))return;
 const my=board.me,row=x=>{
  const n=x.name?clean(x.name):t(['Player','খেলোয়াড়']),can=x.name&&x.tag&&!x.me;
  return`<li${x.me?' class="own"':''}><b>${num(x.place)}</b><i>${x.number?num(clean(x.number)):'–'}</i><span>${n}${x.me?`<small>${t(['You','আপনি'])}</small>`:''}</span><strong>${num(x.strength)}</strong>${can?`<button class="flag" data-x="flag" data-v="${clean(x.tag)}" aria-expanded="${flag===x.tag}" aria-label="${t([`Report the name ${n}`,`${n} নামটি রিপোর্ট করুন`])}">${t(['Report','রিপোর্ট'])}</button>`:''}${can&&flag===x.tag?`<div class="ask7"><p>${t(['Is this name rude or hurtful? You will stop seeing it, and we will check it.','নামটি কি অশালীন বা আপত্তিকর? আপনি এটি আর দেখবেন না, আর আমরা যাচাই করব।'])}</p><button class="btn" data-x="report">${t(['Report name','নাম রিপোর্ট করুন'])}</button><button class="btn line" data-x="flag" data-v="">${t(['Cancel','বাতিল'])}</button></div>`:''}</li>`};
 $('#dlg .board7').innerHTML=`<p>${my?t([`You are ${nth(my.place)} of ${board.players}.`,`${num(board.players)} জনের মধ্যে আপনি ${num(my.place)} নম্বরে।`]):t(['Build a full team of 11 and you will be on this list.','১১ জনের দল গড়লেই আপনি এই তালিকায় আসবেন।'])}</p>${my?.hidden?`<p>${t(['Other players cannot see your shirt name, because it was reported or has a word we do not allow. You can change it on your account page.','আপনার জার্সির নাম অন্যরা দেখতে পাচ্ছেন না, কারণ নামটি রিপোর্ট হয়েছে বা এতে এমন শব্দ আছে যা দেওয়া যায় না। অ্যাকাউন্ট পাতায় নাম বদলাতে পারেন।'])}</p>`:''}
 ${board.top.length?`<div class="heads" aria-hidden="true"><span>${t(['Place','স্থান'])}</span><span>${t(['No.','নম্বর'])}</span><span>${t(['Name','নাম'])}</span><span>${t(['Strength','শক্তি'])}</span></div><ol>${board.top.map(row).join('')}</ol>${my&&!board.top.some(x=>x.me)?`<p class="fine">${t([`The list shows the top 50. Your best team has a strength of ${my.strength}.`,`তালিকায় প্রথম ৫০ জন আছেন। আপনার সেরা দলের শক্তি ${num(my.strength)}।`])}</p>`:''}`:''}
 <p class="fine">${t(['Total team strength is the ratings of your 11 players added together. Each player’s strongest team counts. Others see only your shirt name, shirt number and strength.','আপনার ১১ জন খেলোয়াড়ের রেটিং যোগ করলে দলের মোট শক্তি হয়। প্রত্যেকের সবচেয়ে শক্তিশালী দলটি গোনা হয়। অন্যরা শুধু আপনার জার্সির নাম, নম্বর আর শক্তি দেখেন।'])}</p>`}
/* ---------- playing a friend ----------
   room is what the server says about the room; pass is what this device remembers: the code and how many matches were watched. */
const PASS='offside-room';
let room=null,pass=null,asking=false,wrong='',typed='',busy7=false,offline=false,watching=false,look=0;
try{const p=JSON.parse(localStorage.getItem(PASS));if(/^\d{6}$/.test(p?.code))pass=p}catch{}
{const q=new URLSearchParams(location.search).get('room');
 if(q!==null){history.replaceState(null,'',location.pathname+location.hash);if(/^\d{6}$/.test(q)&&q!==pass?.code){typed=q;asking=true}}}
const LOST=['Could not connect. Check your internet and try again.','সংযোগ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'];
const latin=v=>String(v).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g,'');
const spaced=c=>num(c.slice(0,3))+' '+num(c.slice(3));
const friendly=(c='')=>DB?`<button class="btn ${c}" data-x="friend">${t(['Play a friend','বন্ধুর সঙ্গে খেলুন'])}</button>`:'';
const remember=p=>{pass=p;try{p?localStorage.setItem(PASS,JSON.stringify(p)):localStorage.removeItem(PASS)}catch{}};
const stage=()=>!room?'':room.mine?`${room.seeds.length}/${pass.seen}/${room.joined}/${room.ready}`:'draft';
/* takes the server's answer; false means there is no such room any more */
function enter(r){
 if(r.error){room=null;remember(null);return false}
 if(pass?.code!==r.code)remember({code:r.code,seen:0});
 room=r;asking=false;wrong='';typed='';return true}
const closed=()=>toast(['The room is closed.','রুমটি বন্ধ হয়ে গেছে।']);
/* asks the server for news every few seconds, only while this page is on screen */
async function peek(){
 clearTimeout(look);
 if(!pass||!DB||!here()||document.visibilityState==='hidden'||watching||busy7){if(pass&&here())look=setTimeout(peek,3000);return}
 const code=pass.code,had=room,was=stage(),shut=offline,busyDraw=()=>rolling||hold||$('#dlg').open;
 try{
  const r=await DB.room('get',{room:code});offline=false;
  if(pass?.code!==code||busy7)return void(look=setTimeout(peek,3000));
  if(!enter(r)){closed();if(!busyDraw())page();return}}
 catch(e){offline=true;console.warn('Room:',e.message)}
 if(here()){
  if(!had&&room&&!busyDraw()){if(g.run&&!room.mine)ready7();page()}
  else if(stage()!==was)page();
  else{const c=$('#room');if(c&&(had?.joined!==room?.joined||had?.ready!==room?.ready||shut!==offline))c.outerHTML=roomCard()}}
 look=setTimeout(peek,3000)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&pass&&here())peek()});
/* a team that has finished its tournament can go straight into a room */
const ready7=()=>{g.run=null;g.shown=0;g.on=1;keep()};
async function call(fn,args){
 if(busy7)return null;busy7=true;const b=document.activeElement?.closest?.('button')||$('.asking .btn');b?.setAttribute('aria-busy','true');
 try{return await DB.room(fn,args)}
 catch(e){console.warn('Room:',e.message);wrong=LOST;const p=$('#e-room');p?p.textContent=t(LOST):toast(LOST);return null}
 finally{busy7=false;b?.removeAttribute('aria-busy')}}
const state=()=>offline?['No internet. Trying again…','ইন্টারনেট নেই। আবার চেষ্টা হচ্ছে…']:!room.joined?['Send this code to your friend.','এই কোডটি বন্ধুকে পাঠান।']:room.ready?['Your friend’s team is ready.','বন্ধুর দল তৈরি।']:['Your friend is here and building a team.','বন্ধু এসে গেছেন, দল গড়ছেন।'];
function roomCard(){
 if(!room)return'';
 return `<div class="room" id="room"><p><small>${t(['Room code','রুমের কোড'])}</small><b>${spaced(room.code)}</b></p><p role="status">${t(state())}</p><div>${room.joined?'':`<button class="btn" data-x="invite">${t(['Send the code','কোড পাঠান'])}</button>`}<button class="quiet" data-x="leave">${t(['Leave the room','রুম ছাড়ুন'])}</button></div></div>`}
function ask(){
 $app().innerHTML=`<section class="band asking"><h1>${t(['Play a friend','বন্ধুর সঙ্গে খেলুন'])}</h1><p class="lead">${t(['You each build an eleven on your own phone. When both teams are in, they play one match, and you both see it.','দুজন যার যার ফোনে একাদশ গড়বেন। দুই দল তৈরি হলে একটি ম্যাচ হবে, দুজনই তা দেখবেন।'])}</p>
 <div class="ways"><div><h2>${t(['Start a room','রুম খুলুন'])}</h2><p>${t(['You get a six-digit code to send to your friend.','বন্ধুকে পাঠানোর জন্য ছয় সংখ্যার একটি কোড পাবেন।'])}</p><button class="btn" data-x="open">${t(['Open a room','রুম খুলুন'])}</button></div>
 <form novalidate><h2>${t(['Join a room','রুমে যোগ দিন'])}</h2><label for="code">${t(['Your friend’s code','বন্ধুর দেওয়া কোড'])}</label><input id="code" inputmode="numeric" autocomplete="off" maxlength="8" value="${typed}" aria-describedby="e-room"${wrong?' aria-invalid="true"':''}><p class="err" id="e-room" role="alert">${wrong?t(wrong):''}</p><button class="btn">${t(['Join','যোগ দিন'])}</button></form></div>
 <button class="quiet" data-x="solo">${t(['Back to the game','খেলায় ফিরুন'])}</button></section>`;
 $('.asking form').onsubmit=async e=>{
  e.preventDefault();typed=latin($('#code').value);wrong='';
  if(typed.length!==6){wrong=['The code has six digits.','কোডে ছয়টি সংখ্যা থাকে।'];ask();return $('#code').focus()}
  const r=await call('join',{room:typed});if(!r)return;
  if(r.error){wrong=r.error==='full'?['Two people are already in that room.','ওই রুমে আগেই দুজন আছেন।']:['No room has that code. Check it with your friend.','এই কোডে কোনো রুম নেই। বন্ধুর কাছে মিলিয়ে নিন।'];ask();return $('#code').focus()}
  settle(r)}}
function settle(r){enter(r);if(g.run)ready7();page();scrollTo(0,0);peek()}
/* a team as it travels: places in squads.json, never names */
const pack=()=>({v:RULES,f:g.f,style:g.style,xi:g.xi});
function unpack(p){
 try{
  if(p.v!==RULES||!Object.hasOwn(E.FORM,p.f)||!Object.hasOwn(E.STYLE,p.style)||p.xi.length!==11)return null;
  const xi=E.FORM[p.f].map(([k],i)=>[k,squads[p.xi[i][0]][2][p.xi[i][1]]]);
  return xi.every(([k,x])=>E.fits(k,x))&&new Set(xi.map(x=>x[1][0])).size===11?{style:p.style,xi}:null}
 catch{return null}}
const pals=()=>t(['Your friend’s team','বন্ধুর দল']);
function versus(){
 const mine=unpack(room.mine),theirs=room.theirs&&unpack(room.theirs),n=room.seeds.length,title=t(['You against your friend','আপনি বনাম বন্ধু']);
 watching=false;
 if(!n){$app().innerHTML=`<section class="band">${roomCard()}<h1>${title}</h1><p class="lead">${t(['Your team is in. The match starts by itself when your friend’s team is ready.','আপনার দল জমা হয়েছে। বন্ধুর দল তৈরি হলে ম্যাচ নিজে থেকেই শুরু হবে।'])}</p><div class="seven run"><div class="ctl"><div class="waits">${img('waiting')}</div></div><div>${lineup(mine,room.mine)}</div></div></section>`;return}
 if(!mine||!theirs){$app().innerHTML=`<section class="band">${roomCard()}<h1>${title}</h1><p class="lead">${t(['One of your phones has an older version of the game. Close the app on both phones, open it again, and start a new room.','দুজনের একজনের ফোনে খেলার পুরোনো সংস্করণ আছে। দুই ফোনেই অ্যাপ বন্ধ করে আবার খুলুন, তারপর নতুন রুম খুলুন।'])}</p></section>`;return}
 const game=i=>room.host?E.duel(mine,theirs,room.seeds[i],false):E.duel(theirs,mine,room.seeds[i],true);
 const seen=Math.min(pass.seen,n),live=seen<n,code=room.code,shown=()=>{watching=false;remember({code,seen:seen+1});page();scrollTo(0,0);peek();$('[data-x=rematch]')?.focus({preventScroll:true})};
 if(live){
  watching=true;const m=game(seen);
  $app().innerHTML=`<section class="band"><h1>${title}</h1><div class="seven run"><div class="ctl">${match(t([`Match ${seen+1}`,`ম্যাচ ${num(seen+1)}`]),pals(),`<button class="btn line" data-x="result">${t(['Show the result','ফল দেখুন'])}</button>`)}</div><div>${lineup(mine,room.mine)}</div></div></section>`;
  finish=()=>{clearTimeout(timer);shown()};
  return kickoff(m,()=>room?.code===code&&watching,shown)}
 const all=Array.from({length:n},(_,i)=>game(i)),m=all.at(-1),won=all.filter(x=>x.res==='w').length;
 const how=m.pens?t([` on penalties, ${m.pens[0]}–${m.pens[1]}`,`পেনাল্টিতে (${num(m.pens[0])}–${num(m.pens[1])}) `]):m.extra?t([' after extra time','অতিরিক্ত সময়ে ']):'';
 const goals=(s,h)=>`<div><h3>${h}</h3><ul>${goalList(m,s)||'<li>–</li>'}</ul></div>`;
 $app().innerHTML=`<section class="band">${`<h1>${title}</h1>`}<div class="seven run"><div class="ctl"><div class="final${m.res==='w'?' gold':''}">${img(m.res==='w'?'trophy':'referee')}<strong>${num(m.us)}–${num(m.them)}</strong><div><h2>${m.res==='w'?t([`You won${how}.`,`${how}আপনি জিতেছেন।`]):t([`Your friend won${how}.`,`${how}বন্ধু জিতেছেন।`])}</h2><p>${t([`Matches won: you ${won}, your friend ${n-won}.`,`ম্যাচ জয়: আপনি ${num(won)}, বন্ধু ${num(n-won)}।`])} ${t([`Team ratings: ${E.overall(mine.xi)} and ${E.overall(theirs.xi)}.`,`দলের রেটিং: ${num(E.overall(mine.xi))} ও ${num(E.overall(theirs.xi))}।`])}</p></div></div>
 <div class="goals two">${goals(0,t(['Your team','আপনার দল']))}${goals(1,pals())}</div>
 <div class="row"><button class="btn" data-x="rematch">${t(['Play again','আবার খেলুন'])}</button><button class="btn line" data-x="leave">${t(['Leave the room','রুম ছাড়ুন'])}</button></div><p class="tip">${t(['Play again uses the same two teams. To change yours, leave and start a new room.','আবার খেললে একই দুই দল খেলবে। দল বদলাতে চাইলে রুম ছেড়ে নতুন রুম খুলুন।'])}</p></div>
 <div class="both"><h2>${t(['Your team','আপনার দল'])}</h2>${lineup(mine,room.mine)}<h2>${pals()}</h2>${lineup(theirs,room.theirs,true)}</div></div></section>`}
let finish=()=>{};
/* any team on a pitch, not only the one being built */
function lineup(team,p,blue=false){if(!team)return'';const was=g;g={...g,f:p.f,xi:p.xi,hide:0};away=blue;const h=field();g=was;away=false;return h}
/* ---------- actions ---------- */
function put(x,i){g.xi[i]=x;g.seen.push(g.now);g.now=-1;g.re=ROLLS;hold=null;keep();redraw(filled()===11?'[data-x=play],[data-x=send]':'[data-x=draw]');land(i)}
async function spin(i){
 rolling=true;const e=$('#reel'),b=$('[data-x=draw]');if(b)b.disabled=true;
 if(e&&!calm()){
  const all=[...Array.from({length:16},()=>Math.floor(Math.random()*squads.length)),i],row=k=>`<p><b>${team(k)}</b><span>${num(squads[k][1])}</span></p>`;
  e.classList.add('spin');e.firstChild.innerHTML=e.firstChild.innerHTML+all.map(row).join('');
  const h=e.firstChild.lastChild.offsetTop-e.firstChild.firstChild.offsetTop;
  await e.firstChild.animate({translate:['0 0',`0 ${-h}px`]},{duration:1500,easing:'cubic-bezier(.15,.72,.12,1)',fill:'forwards'}).finished.catch(()=>{});
  e.classList.replace('spin','won');buzz(12);await new Promise(r=>setTimeout(r,430))}
 rolling=false;g.now=i;keep();if(here()){redraw('[data-x=squad]');list()}}
/* the new shirt drops onto its place */
function land(i){
 const e=$(`.xi [data-i="${i}"] .kit`);if(!e||calm())return;buzz(10);
 e.animate({translate:['0 -90px','0 0','0 -9px','0 0'],scale:['1.7','1 .86','1','1'],opacity:[0,1,1,1],offset:[0,.55,.76,1]},{duration:620,easing:'ease-in'});
 e.parentNode.querySelectorAll('span,b').forEach(x=>x.animate({opacity:[0,0,1],scale:[.6,.6,1]},{duration:620}))}
async function hand(text,url){
  try{if(navigator.share)await navigator.share({text,url});else{await navigator.clipboard.writeText(text+' '+url);toast(['Copied. Paste it anywhere to share.','কপি হয়েছে। যেকোনো জায়গায় পেস্ট করে শেয়ার করুন।'])}}
  catch(e){if(e.name!=='AbortError')toast(['Could not share from this browser.','এই ব্রাউজার থেকে শেয়ার করা গেল না।'])}}
const ACT={
 board(){showBoard()},
 flag(v){const was=flag;flag=v;list7();$(`#dlg .board7 ${v?'[data-x=report]':`[data-v="${was}"]`}`)?.focus({preventScroll:true})},
 async report(){
  const id=mine(),tag=flag,b=$('#dlg [data-x=report]');if(!id||!tag||!b||b.disabled)return;
  b.disabled=true;b.setAttribute('aria-busy','true');
  try{const r=await DB.board('report',{tag});if(mine()!==id)return;board=r;flag='';list7();$('#shut')?.focus({preventScroll:true});say7(['Reported. Thank you.','রিপোর্ট হয়েছে। ধন্যবাদ।'])}
  catch(e){console.warn('Report:',e.message);b.disabled=false;b.removeAttribute('aria-busy');say7(e.code==='23514'?['You have reported many names today. Try again tomorrow.','আজ অনেক নাম রিপোর্ট করেছেন। কাল আবার চেষ্টা করুন।']:LOST)}},
 friend(){asking=true;page();scrollTo(0,0)},
 solo(){asking=false;wrong='';page();scrollTo(0,0)},
 async open(){const r=await call('open',{});if(r)settle(r)},
 async invite(){
  const url=`${location.origin+location.pathname}?room=${room.code}#game`,text=t([`Build a World Cup eleven and play mine in Offside. Room code: ${room.code}`,`অফসাইডে বিশ্বকাপ একাদশ গড়ে আমার দলের সঙ্গে খেলুন। রুমের কোড: ${room.code}`]);
  hand(text,url)},
 async send(){const r=await call('team',{room:room.code,team:pack()});if(!r)return;enter(r)||closed();page();scrollTo(0,0);peek()},
 async rematch(){const r=await call('again',{room:room.code,played:room.seeds.length});if(!r)return;enter(r)||closed();page();scrollTo(0,0);peek()},
 result(){finish()},
 async leave(){
  const code=room?.code;if(!code||busy7)return;busy7=true;
  try{await DB.room('leave',{room:code})}catch(e){busy7=false;return toast(LOST)}
  busy7=false;watching=false;clearTimeout(look);clearTimeout(timer);room=null;remember(null);page();scrollTo(0,0)},
 retry(){failed=false;page()},
 f(v){g.f=v;keep();redraw(`[data-x=f][data-v="${v}"]`)},
 style(v){g.style=v;keep();redraw(`[data-x=style][data-v="${v}"]`)},
 hide(v){g.hide=+v;keep();redraw(`[data-x=hide][data-v="${v}"]`)},
 start(){g={...blank(),f:g.f,style:g.style,hide:g.hide,on:1};hold=null;keep();redraw('[data-x=draw]');scrollTo(0,0)},
 draw(){if(rolling||g.now>=0)return;spin(E.draw(squads,open().map(i=>slots()[i][0]),ids(),g.seen))},
 squad(){hold=null;redraw('[data-x=squad]');list()},
 re(v){
  const s=squads[g.now],i=E.draw(squads,open().map(i=>slots()[i][0]),ids(),[...g.seen,g.now],v==='land'?x=>x[1]===s[1]:x=>x[0]===s[0]);
  if(!g.re||i<0||rolling)return;g.re--;g.seen.push(g.now);g.now=-1;$('#dlg').close();page();$('#reel').scrollIntoView({block:'center'});spin(i)},
 take(_,i){
  const x=[g.now,i],to=open(who(x)),kinds=new Set(to.map(j=>slots()[j][0]));$('#dlg').close();
  if(kinds.size===1)return put(x,to[0]);
  hold={x};redraw('.xi .glow')},
 slot(_,i){
  if(hold&&targets().includes(i)){
   if(hold.from===undefined)return put(hold.x,i);
   const a=g.xi[hold.from];g.xi[hold.from]=g.xi[i];g.xi[i]=a;hold=null;keep();redraw(`.xi [data-i="${i}"]`);return land(i)}
  if(g.xi[i])hold=hold?.from===i?null:{from:i};
  redraw(`.xi [data-i="${i}"]`)},
 play(){hold=null;g.run=E.tournament(squads,eleven(),g.style);g.shown=0;keep();redraw('[data-x=skip]');scrollTo(0,0)},
 skip(){step(g.run.length)},
 again(){ACT.reset()},
 join(v){$('#dlg').open&&$('#dlg').close();join(v)},
 reset(){clearTimeout(timer);g={...blank(),f:g.f,style:g.style,hide:g.hide};hold=null;keep();redraw('[data-x=start]');scrollTo(0,0)},
 async share(){
  const c=E.tally(g.run),url=location.origin+location.pathname+'#game';
  const text=t([`My World Cup eleven went ${record(c)} in Offside. Can yours win all seven?`,`অফসাইডে আমার বিশ্বকাপ একাদশের ফল ${record(c)}। আপনার দল কি সাতে সাত করতে পারবে?`]);
  hand(text,url)}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(b)ACT[b.dataset.x](b.dataset.v,+b.dataset.i)});
return{page(){page();if(pass)peek()},forget(){clearTimeout(timer);clearTimeout(look);room=null;asking=false;watching=false;remember(null);board=null;g=blank();bestRun=null;hold=null;try{localStorage.removeItem(KEY)}catch{}}}}
