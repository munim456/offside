/* Tactics: why teams play the way they do. #tactics is the list, #tactic-tikitaka and so on are the topics.
   The twelve systems are in tactics-systems.js. This file turns them into films and pages, and holds the counter-attack,
   which has a moment where you choose what the player with the ball does. Yellow (us) always attacks towards y = 0. */
const PLAYS=(()=>{
const at=(k,u)=>{let i=0;while(i<k.length-1&&k[i+1][0]<=u)i++;const a=k[i],b=k[i+1];if(!b)return a.slice(1,3);const q=Math.max(0,(u-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q]};
/* '*34,25>34,41@1-3.4': a player to watch who runs from one place to another between 1 and 3.4 seconds. g is a goalkeeper */
const man=(s,kit)=>{const o={};if(s[0]==='*'){o.ring=1;s=s.slice(1)}if(s[0]==='g'){kit='gk';s=s.slice(1)}
 const k=[];s.split('>').forEach((p,i)=>{const[xy,t]=p.split('@'),[x,y]=xy.split(',').map(Number);if(!i)return k.push([0,x,y]);const[a,b]=t.split('-').map(Number),q=k[k.length-1];if(a>q[0])k.push([a,q[1],q[2]]);k.push([b,x,y])});return[kit,k,o]};
/* one step. b: who has the ball and when they pass it on, u0 is the first of us and t0 the first of them. The ball goes with its player until then */
function play(c,d,us,them,b,m=[]){
 const U=us.map(s=>man(s,'us')),X=them.map(s=>man(s,'them')),a=[...U,...X],s={v:'wide',open:1,d,c,a,m};
 const xs=a.flatMap(p=>p[1].map(q=>q[1])),ys=a.filter(p=>p[0]!=='gk').flatMap(p=>p[1].map(q=>q[2]));
 s.z=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2,Math.min(1.9,Math.max(1,72/(Math.max(...ys)-Math.min(...ys)+26)))];
 if(b){
  const who=w=>typeof w==='string'?(w[0]==='u'?U:X)[+w.slice(1)]:null,B=[];let t=0,loft=0;
  b.forEach(([w,off,h],i)=>{const p=who(w),next=b[i+1];if(!p)return;
   const near=(u,to)=>{const q=at(p[1],u),dx=to[0]-q[0],dy=to[1]-q[1],l=Math.hypot(dx,dy)||1;return[q[0]+dx/l*.9,q[1]+dy/l*.9]};
   const end=next?Math.min(off,d):d,spot=u=>next&&who(next[0])?at(who(next[0])[1],u):next?next:[at(p[1],u)[0],at(p[1],u)[1]+(p[0]==='us'?-5:5)];
   for(const u of[t,...p[1].map(q=>q[0]).filter(q=>q>t&&q<end),end]){const l=B.length;B.push([u,...near(u,spot(end)),0,u===t?loft:0]);if(l&&B[l][0]-B[l-1][0]<.001)B.pop()}
   if(!next)return;
   const from=B[B.length-1],n=who(next[0]);p[2].p=[...(p[2].p||[]),[Math.max(0,off-.1),p[0]+'_kick'+(p[0]==='us'?0:180)],[off+.8,p[0]+'_stand'+(p[0]==='us'?0:180)]];
   if(!n){B.push([off+.75,next[0],next[1],next[2]||0]);return}
   /* the pass meets the player where they will be. Long passes go through the air */
   let e=off+.45,g;for(let j=0;j<6;j++){g=at(n[1],e);e=off+Math.max(.4,Math.hypot(g[0]-from[1],g[1]-from[2])/19)}
   const far=Math.hypot(g[0]-from[1],g[1]-from[2]);t=e;loft=far>26?far/9:0});
  s.b=B}
 return s}
/* the shape: eleven players, and one line after another lights up with its number */
function shape(c,rows,more=[]){
 const s=play(c,7,[...rows.flatMap(([y,xs])=>xs.map(x=>x+','+y)),'g34,'+Math.min(101,rows[0][0]+15)],[]);
 rows.forEach(([y,xs],i)=>{const t=.5+i*.8;if(xs.length>1)s.m.push(['path',[[xs[0],y],[xs[xs.length-1],y]],t,.6]);if(i||xs.length>1)s.m.push(['tag',[String(xs.length),String(xs.length).replace(/\d/g,n=>'০১২৩৪৫৬৭৮৯'[n])],xs[0],y,'gold',t+.3])});
 s.m.push(...more);return s}
return{play,shape,at}})();
const TACTICS={
counter:{t:['Counter-attack','কাউন্টার অ্যাটাক'],s:'',w:['The idea behind many of these teams','এসব দলের অনেকের পেছনের ভাবনা'],p:['Win the ball, then attack before the other team gets back.','বল কেড়ে নিন, প্রতিপক্ষ ফেরার আগেই আক্রমণ করুন।'],
film:[
{v:'wide',z:[34,62,1.25],d:6.5,c:['Blue attack with many players. Look at the empty grass behind them. Yellow stay close together and wait.','নীল দল অনেক খেলোয়াড় নিয়ে আক্রমণে। তাদের পেছনের ফাঁকা মাঠটা দেখুন। হলুদ দল কাছাকাছি থেকে অপেক্ষা করছে।'],
 a:[['them',[[0,40,64],[3,36,71]],{ring:1}],['them',[[0,12,68],[3,15,75]]],['them',[[0,57,68],[3,54,75]]],['them',[[0,27,60],[3,26,67]]],['them',[[0,47,60],[3,46,66]]],['them',[[0,29,46],[3,29,49]]],['them',[[0,41,46],[3,41,49]]],
  ['us',[[0,21,82],[3,20,84]]],['us',[[0,30,84],[3,29,86]]],['us',[[0,40,84],[3,39,86]]],['us',[[0,49,82],[3,48,84]]],['us',[[0,31,75],[3,30,78]]],['us',[[0,42,75],[3,41,78]]],['us',[[0,35,57],[3,35,58]]]],
 b:[[0,40.5,65],[3,36.4,72]],m:[['area',8,20,60,43,'#f9c83a55',3],['tag',['Empty space','ফাঁকা জায়গা'],34,31,'gold',3.4]]},
{v:'wide',z:[34,74,1.9],d:5,c:['Blue try a pass through the middle. A Yellow player reads it, steps in front and takes the ball.','নীল দল মাঝখান দিয়ে পাস দিতে যায়। হলুদ দলের একজন আগেই বুঝে সামনে এসে বল কেড়ে নেয়।'],
 a:[['them',[[0,36,71]],{p:[[1,'them_kick180'],[1.8,'them_stand180']]}],['them',[[0,26,67]]],['them',[[0,46,66]]],['them',[[0,33,81]]],
  ['us',[[0,29,79],[1.1,29,79],[1.9,33.6,76.6]],{ring:1}],['us',[[0,42,78]]],['us',[[0,24,86]]],['us',[[0,40,86]]],['us',[[0,35,59]]]],
 b:[[0,36.2,72],[1.1,36.2,72],[1.9,34.2,76.2]],m:[['tag',['Ball won','বল কেড়ে নিয়েছে'],33.6,76.6,'good',2.1]]},
{v:'wide',z:[34,64,1.6],d:5,c:['The first pass goes forward, at once. Every extra touch gives Blue time to run back.','প্রথম পাসটি সামনে, সঙ্গে সঙ্গে। একটি বাড়তি টাচ মানেই নীল দল ফেরার সময় পেয়ে যায়।'],
 a:[['us',[[0,33.6,76.6]],{p:[[1,'us_kick0'],[2,'us_stand0']]}],['us',[[0,35,59],[1.2,35,59],[2.2,36,57]],{ring:1}],['us',[[0,18,72],[1.2,18,71],[4.8,16,50]]],['us',[[0,52,72],[1.2,52,71],[4.8,53,50]]],
  ['them',[[0,36,71],[1.4,36,71],[4.8,37,62]]],['them',[[0,26,67],[1.4,26,67],[4.8,28,60]]],['them',[[0,46,66],[1.4,46,66],[4.8,45,60]]],['them',[[0,29,49],[2,29,49],[4.8,30,44]]],['them',[[0,41,49],[2,41,49],[4.8,41,44]]]],
 b:[[0,34,75.6],[1.1,34,75.6],[2.3,36,57.8]],m:[['path',[[34,75.6],[36,58]],.2,.8],['tag',['Forward first','আগে সামনে'],33.6,76.6,'gold',1.3]]},
{v:'wide',z:[34,40,1.5],d:6,c:['One player runs with the ball through the middle. Two more sprint wide. Now it is three attackers against two defenders.','একজন মাঝখান দিয়ে বল নিয়ে দৌড়ায়। আরও দুজন দুই পাশে ছোটে। এখন তিন আক্রমণকারীর সামনে মাত্র দুই ডিফেন্ডার।'],
 a:[['us',[[0,36,53],[5.4,34,27]],{ring:1}],['us',[[0,16,54],[5.4,14,26]]],['us',[[0,53,54],[5.4,54,26]]],['them',[[0,30,43],[5.4,30,20]]],['them',[[0,41,43],[5.4,40,20]]],['them',[[0,37,62],[5.4,36,37]]],['them',[[0,28,62],[5.4,25,39]]],['gk',[[0,34,3]]]],
 b:[[0,36,52],[5.4,34,26]],m:[['path',[[16,54],[14,28]],.4,2.4],['path',[[53,54],[54,28]],.4,2.4],['tag',['3 against 2','৩ বনাম ২'],53,40,'gold',2.2]]},
{v:'wide',z:[34,14,2],d:6.5,c:['A defender has to come to the ball. That leaves a team-mate free. Pass at that moment, and there is a clear chance to score.','একজন ডিফেন্ডারকে বলের দিকে আসতেই হয়। তখন এক সতীর্থ ফাঁকা হয়ে যায়। ঠিক তখনই পাস দিলে গোলের পরিষ্কার সুযোগ।'],
 a:[['us',[[0,34,29],[1.3,34,25]],{p:[[1.4,'us_kick45',1],[2.3,'us_stand0']]}],['us',[[0,14,28],[1.4,15,22],[2.6,21,13.5]],{ring:1,p:[[3.2,'us_kick45'],[4.4,'us_cheer']]}],['us',[[0,54,28],[1.4,53,22.5],[3.4,45,14]]],
  ['them',[[0,31,20],[1.3,33,22.3]]],['them',[[0,41,19],[1.4,42,18],[3.2,37,11]]],['gk',[[0,34,2.4],[2.6,31.5,2]],{p:[[3.5,'!gk_dive']]}]],
 b:[[0,34,28],[1.4,34,24],[2.6,21.6,12.8],[3.25,22.2,12],[4,36.4,-1.6,1]],m:[['tag',['Free player','ফাঁকা খেলোয়াড়'],15,22,'good',.7,3],['tag',['Goal','গোল'],21,13.5,'gold',4.1]]}],
f:[['It works because the other team has not got back into place yet.','প্রতিপক্ষ তখনো নিজের জায়গায় ফেরেনি, তাই এটি কাজ করে।'],
['Speed matters more than many passes.','অনেক পাসের চেয়ে গতি বেশি জরুরি।'],
['The risk: players who run forward leave space behind them too.','ঝুঁকি: যারা সামনে ছোটে, তাদের পেছনেও ফাঁকা জায়গা থাকে।']],
look:[[['When a team loses the ball','দল বল হারালে'],['Count how many of its players are ahead of the ball. If it is many, a counter-attack is on.','গুনে দেখুন তাদের কতজন বলের সামনে রয়ে গেছে। অনেকজন হলে কাউন্টার অ্যাটাকের সুযোগ আছে।']],
[['The first pass','প্রথম পাস'],['Does it go forward or back? Forward means they want to attack quickly.','পাসটি সামনে গেল, না পেছনে? সামনে মানে তারা দ্রুত আক্রমণ চায়।']],
[['The runners without the ball','বল ছাড়া যারা দৌড়ায়'],['Watch them, not only the ball. They pull defenders apart and make the space.','শুধু বল নয়, তাদেরও দেখুন। তারাই ডিফেন্ডারদের আলাদা করে জায়গা বানায়।']]],
/* the moment to choose. All answers start where the film "ask" ends */
play:{q:['You have the ball. One defender comes to you, the other stays close to B. What do you do?','বল আপনার কাছে। এক ডিফেন্ডার আপনার দিকে আসছে, অন্যজন খ-এর কাছে। কী করবেন?'],
 ask:{a:[['us',[[0,35,36],[2,34,27]],{ring:1}],['us',[[0,15,35],[2,16,25.5]]],['us',[[0,54,35],[2,51,25]]],['them',[[0,33,24],[2,33.4,22.6]]],['them',[[0,43,24],[2,47,19]]],['gk',[[0,34,2.6]]]],
  b:[[0,35,35],[2,34,26]],m:[['tag',['A','ক'],16,25.5,'gold',1.6],['tag',['B','খ'],51,25,'gold',1.6]]},
 go:[
 {t:['Pass to A','ক-কে পাস'],good:1,h:['Yes. A was free.','ঠিক। ক ফাঁকা ছিল।'],p:['One defender came to you and the other was with B, so nobody was left for A. Finding the free player is the whole idea.','একজন এসেছিল আপনার দিকে, অন্যজন ছিল খ-এর সঙ্গে। তাই ক-এর জন্য কেউ ছিল না। ফাঁকা খেলোয়াড়কে খুঁজে পাওয়াই আসল কথা।'],
  s:{a:[['us',[[0,34,27]],{p:[[.4,'us_kick45',1],[1.3,'us_stand0']]}],['us',[[0,16,25.5],[.5,16,24.5],[1.9,22,13.5]],{ring:1,p:[[2.5,'us_kick45'],[3.6,'us_cheer']]}],['us',[[0,51,25],[2.6,46,14]]],['them',[[0,33.4,22.6],[.5,33.4,23],[2.6,30,16]]],['them',[[0,47,19],[.6,46,18.5],[2.6,39,11]]],['gk',[[0,34,2.6],[1.9,32,2]],{p:[[2.8,'!gk_dive']]}]],
   b:[[0,34,26],[.5,34,26],[1.9,22.6,12.8],[2.55,23.2,12],[3.3,36.4,-1.6,1]],m:[['tag',['Goal','গোল'],22,13.5,'good',3.4]]}},
 {t:['Pass to B','খ-কে পাস'],h:['B was marked.','খ-এর পাশে ডিফেন্ডার ছিল।'],p:['The defender beside B reaches the pass first. A was alone on the other side.','খ-এর পাশের ডিফেন্ডার আগে বলের কাছে পৌঁছে যায়। অন্য পাশে ক একা ছিল।'],
  s:{a:[['us',[[0,34,27]],{p:[[.4,'us_kick45'],[1.3,'us_stand0']]}],['us',[[0,16,25.5],[2,18,19]]],['us',[[0,51,25],[.5,51,24.5],[1.6,49.5,21.5]]],['them',[[0,33.4,22.6]]],['them',[[0,47,19],[.5,47,19],[1.5,45.2,20]],{ring:1}],['gk',[[0,34,2.6]]]],
   b:[[0,34,26],[.5,34,26],[1.5,44.4,20.6]],m:[['tag',['Ball lost','বল হারাল'],45.2,20,'bad',1.7]]}},
 {t:['Keep running','দৌড়াতে থাকা'],h:['Too long on the ball.','বল বেশিক্ষণ রেখে দিলেন।'],p:['You run straight into the defender, and the advantage of three against two is gone. Pass when the defender comes, not after.','সোজা ডিফেন্ডারের সামনে গিয়ে পড়লেন, তিন বনাম দুইয়ের সুবিধা শেষ। ডিফেন্ডার এগিয়ে আসার মুহূর্তেই পাস দিন, পরে নয়।'],
  s:{a:[['us',[[0,34,27],[1,33.8,24]]],['us',[[0,16,25.5],[2,18,19]]],['us',[[0,51,25],[2,49,20]]],['them',[[0,33.4,22.6],[1,33.4,22.4],[2.2,30,26]],{ring:1}],['them',[[0,47,19],[2,45,17]]],['gk',[[0,34,2.6]]]],
   b:[[0,34,26],[1,33.7,23],[2.2,29.6,27]],m:[['tag',['Ball lost','বল হারাল'],33.4,22.4,'bad',1.3]]}}]}}};
Object.assign(TACTICS,(typeof SYSTEMS==='undefined'?require('./tactics-systems.js'):SYSTEMS)(PLAYS));
const TACTIC_GROUPS=[
[['Attack and keep the ball','আক্রমণ ও বল দখল'],['tikitaka','total','positional','falsenine']],
[['Press and win it back','চাপ দিয়ে বল কাড়া'],['gegen','sacchi','wingback']],
[['Defend, then counter','রক্ষণ, তারপর পাল্টা আক্রমণ'],['catenaccio','lowblock','counter']],
[['Classic shapes','পুরোনো বিখ্যাত সাজ'],['xmastree','square','wm']]];
/* words that the pages use */
const TACTIC_WORDS=[
[['4-3-3','৪-৩-৩'],['How the players stand, counted from the back: 4 defenders, 3 midfielders, 3 attackers. The goalkeeper is not counted.','খেলোয়াড়রা কীভাবে দাঁড়ায়, পেছন থেকে গোনা: ৪ ডিফেন্ডার, ৩ মিডফিল্ডার, ৩ আক্রমণকারী। গোলরক্ষককে ধরা হয় না।']],
[['Press','প্রেস'],['Run at the player with the ball so they have no time.','বল পায়ে খেলোয়াড়ের দিকে ছুটে যাওয়া, যাতে সে সময় না পায়।']],
[['Counter-attack','কাউন্টার অ্যাটাক'],['A fast attack right after winning the ball.','বল কেড়েই দ্রুত আক্রমণ।']],
[['High line','হাই লাইন'],['Defenders stand far from their own goal.','ডিফেন্ডাররা নিজেদের গোল থেকে দূরে দাঁড়ায়।']],
[['Overload','ওভারলোড'],['More players than the other team in one area.','এক জায়গায় প্রতিপক্ষের চেয়ে বেশি খেলোয়াড়।']],
[['Man-marking','ম্যান-মার্কিং'],['Each defender follows one opponent.','প্রতিটি ডিফেন্ডার একজন প্রতিপক্ষের পিছু নেয়।']],
[['Zonal marking','জোনাল মার্কিং'],['Each defender guards an area.','প্রতিটি ডিফেন্ডার একটি এলাকা পাহারা দেয়।']],
[['Full-back','ফুল-ব্যাক'],['The defender on the left or right side.','বাঁ বা ডান পাশের ডিফেন্ডার।']],
[['Playmaker','প্লেমেকার'],['The player whose passes create the chances.','যার পাসে গোলের সুযোগ তৈরি হয়।']]];
function OffsideTactics({$,$$,t,reel,REELS}){
const HEAD=['Tactics','কৌশল'],step=(s,d)=>({short:1,v:'wide',z:[34,20,1.8],d,c:['',''],...s});
const film=(id,steps,name,cls='')=>{REELS.set(id,steps);return reel(steps,name,`data-reel="${id}" data-kept="tactic"`,cls?Sim.ANGLES.filter(a=>/top|tv|eyes/.test(a[0])):Sim.ANGLES,cls)};
const bn=()=>t(['','1'])==='1',shapeOf=s=>bn()?s.replace(/\d/g,n=>'০১২৩৪৫৬৭৮৯'[n]):s;
const row=k=>{const x=TACTICS[k];return`<a href="#tactic-${k}"><b>${t(x.t)}</b>${x.s?`<i>${shapeOf(x.s)}</i>`:''}<span>${t(x.p)}</span><small>${t(x.w)}</small></a>`};
function list(){$('#app').innerHTML=`<section class="band"><h1>${t(HEAD)}</h1><p class="lead">${t(['How the great teams played, in simple words. Watch each plan in 3D and see how other teams beat it.','বিখ্যাত দলগুলো কীভাবে খেলত, সহজ ভাষায়। প্রতিটি পরিকল্পনা ৩ডি-তে দেখুন, আর দেখুন কীভাবে তা হারানো যায়।'])}</p>
 <details class="words-key"><summary><h2>${t(['Words to know first','আগে জেনে নিন'])}</h2></summary><dl>${TACTIC_WORDS.map(([a,b])=>`<div><dt>${t(a)}</dt><dd>${t(b)}</dd></div>`).join('')}</dl></details>
 ${TACTIC_GROUPS.map(([h,a])=>`<h2 class="tact-h">${t(h)}</h2><div class="tacts">${a.map(row).join('')}</div>`).join('')}</section>`}
const near=k=>{const o=TACTIC_GROUPS.flatMap(g=>g[1]),i=o.indexOf(k),a=(j,c,n)=>o[j]?`<a class="${c}" href="#tactic-${o[j]}"><small>${t(n)}</small>${t(TACTICS[o[j]].t)}</a>`:'<span></span>';return`<nav class="beside" aria-label="${t(['Other tactics','অন্য কৌশল'])}">${a(i-1,'back',['Previous','আগেরটি'])}${a(i+1,'next',['Next','পরেরটি'])}</nav>`};
/* one of the twelve systems */
function system(k,x){
 const[q,all,why,ok=0]=x.q;
 $('#app').innerHTML=`<section class="band rule tactic"><div class="head"><a href="#tactics">${t(['All tactics','সব কৌশল'])}</a><h1>${t(x.t)}</h1><p class="shape-of"><b>${shapeOf(x.s)}</b> ${t(x.w)}</p><p class="lead">${t(x.p)}</p></div>${film('tactic',x.film,t(x.t))}</section>
 <section class="band system"><div><h2>${t(['How it works','যেভাবে কাজ করে'])}</h2><ul class="facts">${x.how.map(f=>`<li>${t(f)}</li>`).join('')}</ul></div>
 <div><h2>${t(['Its weak side','এর দুর্বল দিক'])}</h2><p>${t(x.risk)}</p></div><div><h2>${t(['The real story','আসল গল্প'])}</h2><p>${t(x.story)}</p>${x.note?`<p class="also"><b>${t(['Good to know:','জেনে রাখুন:'])}</b> ${t(x.note)}</p>`:''}</div></section>
 <section class="band"><h2>${t(['Did you get it?','বুঝেছেন তো?'])}</h2><div class="ask1"><p>${t(q)}</p><div class="moves">${all.map((a,i)=>`<button data-pick1="${i}" aria-pressed="false">${t(a)}</button>`).join('')}</div><div class="said" role="status"></div></div>
 ${near(k)}<p class="from">${t(['Sources (in English):','তথ্যসূত্র (ইংরেজি):'])} ${x.src.map(([n,u])=>`<a href="${u}" rel="noopener">${n}</a>`).join(', ')}</p></section>`;
 const b=$$('[data-pick1]');b.forEach((e,i)=>e.onclick=()=>{b.forEach(o=>o.setAttribute('aria-pressed',o===e));
  $('.said').innerHTML=`<h3 class="${i===ok?'yes':'no'}">${t(i===ok?['Yes, that is right.','হ্যাঁ, ঠিক।']:['Not this one. Try again.','এটি নয়। আবার চেষ্টা করুন।'])}</h3>${i===ok?`<p>${t(why)}</p>`:''}`;$('.said').scrollIntoView({block:'nearest',behavior:Art.calm()?'auto':'smooth'})})}
function topic(){
 const k=location.hash.slice(8),x=TACTICS[k],p=x.play;if(!p)return system(k,x);
 $('#app').innerHTML=`<section class="band rule tactic"><div class="head"><a href="#tactics">${t(['All tactics','সব কৌশল'])}</a><h1>${t(x.t)}</h1><p class="lead">${t(x.p)}</p></div>${film('tactic',x.film,t(x.t))}
 <div class="text"><h2>${t(['In short','সংক্ষেপে'])}</h2><ul class="facts">${x.f.map(f=>`<li>${t(f)}</li>`).join('')}</ul></div></section>
 <section class="band choose"><h2>${t(['Your move','এবার আপনার চাল'])}</h2><div class="turn">${film('turn',[step(p.ask,2.8)],t(p.q),'solo')}<div class="q"><p>${t(p.q)}</p><div class="moves">${p.go.map((g,i)=>`<button data-move="${i}" aria-pressed="false">${t(g.t)}</button>`).join('')}</div><div class="said" role="status"></div></div></div></section>
 <section class="band"><h2>${t(['Look for this in a real match','আসল ম্যাচে এগুলো খেয়াল করুন'])}</h2><div class="spot">${x.look.map(([h,b])=>`<div><h3>${t(h)}</h3><p>${t(b)}</p></div>`).join('')}</div>${near(k)}</section>`;
 const el=$('[data-reel=turn]'),said=$('.said'),all=$$('[data-move]');
 all.forEach((b,i)=>b.onclick=()=>{const g=p.go[i];all.forEach(o=>o.setAttribute('aria-pressed',o===b));el._film.set([step(g.s,i?3.6:5)]);
  said.innerHTML=`<h3 class="${g.good?'yes':'no'}">${t(g.h)}</h3><p>${t(g.p)}</p>${g.good?'':`<button class="btn" data-back>${t(['Try again','আবার চেষ্টা করুন'])}</button>`}`;
  said.scrollIntoView({block:'nearest',behavior:Art.calm()?'auto':'smooth'});
  const r=$('[data-back]');if(r)r.onclick=()=>{all.forEach(o=>o.setAttribute('aria-pressed',false));said.innerHTML='';el._film.set([step(p.ask,2.8)]);all[0].focus({preventScroll:true})}})}
const card=()=>`<section class="band"><a class="tactlink" href="#tactics"><h2>${t(['Understand the tactics','খেলার কৌশল বুঝুন'])}</h2><p>${t(['Tiki-taka, gegenpressing, catenaccio: see in 3D how the great teams played, and how others beat them.','টিকি-টাকা, গেগেনপ্রেসিং, কাতেনাচ্চো: বিখ্যাত দলগুলো কীভাবে খেলত আর কীভাবে হারত, ৩ডি-তে দেখুন।'])}</p><span class="btn">${t(['Open tactics','কৌশল দেখুন'])}</span></a></section>`;
return{list,topic,card}}
if(typeof module!=='undefined')module.exports={TACTICS,TACTIC_GROUPS,TACTIC_WORDS};
