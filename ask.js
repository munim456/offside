/* Ask the referee: the chat page. ask-brain.js finds the part of the rules; this file shows it and opens it.
   Questions are not sent or saved. The chat is forgotten when the app closes. */
function OffsideAsk({$,$$,t,num,to,lawName,wide,calm,data}){
/* short facts and lists have no heading of their own, so they get one here */
const NAME={
'field.f1':['How big is the goal?','গোলপোস্ট কত বড়?'],
'fouls.f0':['Which tackle brings a card?','কোন ট্যাকলে কার্ড হয়?'],
'fouls.f2':['What happens after two yellow cards?','দুটি হলুদ কার্ড পেলে কী হয়?'],
'kickoff.f2':['Can you score straight from a kick-off?','কিক-অফ থেকে সরাসরি গোল হয়?'],
'throwin.f2':['What if a throw-in takes too long?','থ্রো-ইনে দেরি করলে কী হয়?'],
'goalkick.f2':['What if a goal kick takes too long?','গোল কিকে দেরি করলে কী হয়?'],
n4:['Can VAR check a second yellow card?','VAR কি দ্বিতীয় হলুদ কার্ড দেখতে পারে?'],
a1:['Is there a card if the goal is scored anyway?','ফাউলের পরও গোল হয়ে গেলে কি কার্ড হয়?'],
a2:['What if the wrong player gets the card?','ভুল খেলোয়াড় কার্ড পেলে কী হয়?'],
a3:['How many substitutes in a friendly?','প্রীতি ম্যাচে কয়জন বদলি?'],
a4:['Who wins if a team has too few players?','খেলোয়াড় কম থাকায় ম্যাচ বন্ধ হলে কে জেতে?'],
o0:['Can you be sent off for covering your mouth?','মুখ ঢেকে কথা বললে কি লাল কার্ড?'],
o1:['What if a player walks off in protest?','প্রতিবাদে মাঠ ছাড়লে কী হয়?'],
o2:['Can VAR check a corner?','VAR কি কর্নার দেখতে পারে?'],
o3:['Can the referee wear a camera?','রেফারি কি ক্যামেরা পরতে পারেন?']};
const PAGE={
news:[['New this season','এই মৌসুমে নতুন'],['Everything that changed in the 2026/27 rules is on one page.','২০২৬/২৭ সালের নিয়মে যা বদলেছে, সব এক পাতায় আছে।'],['See what changed','কী বদলেছে দেখুন']],
matches:[['Match scores','ম্যাচের স্কোর'],['Scores, times and league tables are on the matches page.','স্কোর, সময় ও পয়েন্ট টেবিল আছে ম্যাচের পাতায়।'],['Open the matches','ম্যাচের পাতা খুলুন']],
check:[['Offside video check','অফসাইড ভিডিও যাচাই'],['Give a clip of the play, and the app checks if it was offside.','খেলার ভিডিও দিন, অফসাইড ছিল কি না অ্যাপ দেখে বলবে।'],['Check a video','ভিডিও যাচাই করুন']],
referee:[['You are the referee','এবার আপনি রেফারি'],['Watch a play and make the call yourself.','খেলা দেখে নিজেই সিদ্ধান্ত দিন।'],['Start the quiz','কুইজ শুরু করুন']]};
const EXAMPLES=['fouls.e4','offside.e3','fouls.e2','q1','players.e2','penalty.e3'];
const HELLO=/^(hi|hey+|hello|salam|assalamu alaikum|hola|হাই|হ্যালো|সালাম|আসসালামু আলাইকুম)$/i,THANKS=/^(thanks|thank you|thank u|thx|ok|okay|great|nice|good|dhonnobad|ধন্যবাদ|ঠিক আছে|আচ্ছা|ওকে)( ref| referee| so much| a lot)?$/i;
const safe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PENDING={id:null};
let chat=[],last=null;

/* what a part of the rules says, where it is, and where its button goes */
function part(id){
 const D=data(),m=/^(\w+)\.(\w)(\d)$/.exec(id),s=/^([qdnao])(\d)$/.exec(id);
 if(id.startsWith('page.')){const k=id.slice(5),p=PAGE[k];return{h:p[0],p:[p[1]],go:[['#'+k,p[2]]]}}
 if(m){
  const [,k,kind,i]=m,l=D.LAW[k],x=kind==='e'?D.EXPLAIN[k]?.[i]:l?.f[i]&&[NAME[id],l.f[i]];if(!l||!x)return null;
  return{h:x[0],p:[x[1]],k,go:[[to(k),['Take me to this rule','এই নিয়মে নিয়ে যান'],id]]}}
 const i=+s[2];
 if(s[1]==='q'){const q=D.Q[i];return q&&{h:q.t,p:q.f,go:q.r.map(k=>[to(k),D.LAW[k].t])}}
 if(s[1]==='d'){const d=D.DET[i];return d&&{h:d[0],p:[d[1]],k:'offside',go:[['#offside',['Take me to this rule','এই নিয়মে নিয়ে যান'],id]]}}
 const x=s[1]==='n'?D.NEW[i]?.[2]:s[1]==='a'?D.ALSO[i]:D.OPTIONAL[i];
 return x&&{h:NAME[id],p:[x],where:s[1]==='o'?['New this season, only where the competition chooses it','এই মৌসুমে নতুন, শুধু যে প্রতিযোগিতা চাইবে']:['New this season','এই মৌসুমে নতুন'],go:[['#news',['Take me to this rule','এই নিয়মে নিয়ে যান'],id]]}}

const chips=ids=>`<div class="chips">${ids.filter(part).map(id=>`<button type="button" data-pick="${id}">${part(id).k?`<small>${t(data().LAW[part(id).k].t)}</small>`:''}${t(part(id).h)}</button>`).join('')}</div>`;
const says=(html,cls='')=>`<div class="ref ${cls}"><img src="art/referee.webp" width="44" height="44" alt="${t(['Referee','রেফারি'])}"><div>${html}</div></div>`;
function answer(id,more){
 const a=part(id);if(!a)return none();
 const where=a.k?`${lawName(a.k)}, ${t(data().LAW[a.k].t)}`:a.where?t(a.where):'';
 return says(`${where?`<small>${where}</small>`:''}<h2>${t(a.h)}</h2>${a.p.length>1?`<ul class="facts">${a.p.map(x=>`<li>${t(x)}</li>`).join('')}</ul>`:`<p>${t(a.p[0])}</p>`}
 <div class="row">${a.go.map(([h,n,at])=>`<a class="btn" href="${h}"${at?` data-at="${at}"`:''}>${t(n)}</a>`).join('')}</div>
 ${more?.length?`<p class="or">${t(['Or did you mean','নাকি জানতে চান'])}</p>${chips(more)}`:''}`)}
const none=()=>says(`<p>${t(['I could not find that in this app. I only know the rules of football. Try other words, or pick one of these.','অ্যাপে এটি খুঁজে পেলাম না। আমি শুধু ফুটবলের নিয়ম জানি। অন্যভাবে লিখে দেখুন, বা এখান থেকে বেছে নিন।'])}</p>${chips(EXAMPLES.slice(0,3))}<a class="more" href="#rules">${t(['See all the rules','সব নিয়ম দেখুন'])}</a>`);
const reply=m=>
 m.me!==undefined?`<p class="me">${m.pick?t(part(m.pick)?.h||['','']):safe(m.me)}</p>`:
 m.how==='hello'?says(`<p>${t(['Hello! What do you want to know about the rules?','হ্যালো! কোন নিয়ম জানতে চান?'])}</p>`):
 m.how==='thanks'?says(`<p>${t(['Any time. Ask me another one.','আবার যেকোনো সময় জিজ্ঞাসা করুন।'])}</p>`):
 m.how==='sure'?answer(m.list[0],m.list.slice(1,3)):
 m.how==='near'?says(`<p>${t(['I am not sure what you mean. Is it one of these?','ঠিক বুঝতে পারিনি। এগুলোর কোনোটি কি?'])}</p>${chips(m.list)}`):none();

function draw(){
 $('#talk').innerHTML=says(`<p>${t(['Ask me any football rule in your own words. I will answer and take you to it.','ফুটবলের যেকোনো নিয়ম নিজের ভাষায় জিজ্ঞাসা করুন। উত্তর দেব, নিয়মটির কাছেও নিয়ে যাব।'])}</p>${chat.length?'':chips(EXAMPLES)}`)+chat.map(reply).join('')}
/* the newest question goes to the top, with its answer under it */
const show=()=>{const m=$$('#talk .me').pop();if(m)m.scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'})};
function ask(text,pick){
 text=text.trim();if(!text&&!pick)return;
 chat.push({me:text,pick});
 if(pick){chat.push({how:'sure',list:[pick]});last=AskBrain.ideas(part(pick).h[0])}
 else{const plain=text.replace(/[!.,?।]+/g,'').trim();
  if(HELLO.test(plain))chat.push({how:'hello'});else if(THANKS.test(plain))chat.push({how:'thanks'});
  else{const r=AskBrain.find(text,last);chat.push({how:r.how,list:r.list});if(r.how!=='none')last=r.q}}
 if(chat.length>60)chat=chat.slice(-60);
 if($('#talk')){draw();show()}}

function page(){
 $('#app').innerHTML=`<section class="band askref"><h1>${t(['Ask the referee','রেফারিকে জিজ্ঞাসা করুন'])}</h1><p class="lead">${t(['In English or Bangla. Works without internet, and your questions stay on your device.','বাংলা বা ইংরেজিতে। ইন্টারনেট ছাড়াও চলে, আপনার প্রশ্ন এই ডিভাইসেই থাকে।'])}</p>
 <div id="talk" role="log" aria-live="polite"></div>
 <form id="askform"><label for="askbox">${t(['Your question','আপনার প্রশ্ন'])}</label><input id="askbox" type="text" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="${t(['Can a keeper pick up a back-pass?','গোলরক্ষক কি ব্যাকপাস ধরতে পারে?'])}"><button class="btn" aria-label="${t(['Ask','জিজ্ঞাসা করুন'])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg></button></form></section>`;
 draw();
 $('#askform').onsubmit=e=>{e.preventDefault();const b=$('#askbox'),v=b.value;b.value='';ask(v)};
 $('#talk').onclick=e=>{const p=e.target.closest('[data-pick]'),a=e.target.closest('[data-at]');if(p)ask('',p.dataset.pick);if(a)PENDING.id=a.dataset.at}}

/* called after a page is drawn: finds the words the answer came from, opens them and marks them */
function land(){
 if($('#askbox')){if(chat.length)$$('#talk .me').pop()?.scrollIntoView({block:'start'});if(wide())$('#askbox').focus({preventScroll:true});return}
 const id=PENDING.id;PENDING.id=null;if(!id)return;
 const m=/(\w)(\d)$/.exec(id),i=+m[2];let e;
 if(m[1]==='e'){
  e=$$('#app .words .qa')[i];$$('#app [data-clip]')[i]?.click();
  if(e?.matches('details'))e.open=true;if(e?.matches('[data-flip]')&&e.getAttribute('aria-expanded')!=='true')e.click()}
 else if(m[1]==='f'){const c=$('#app .gist .cases'),f=$$('#app .gist .facts li');e=c?i?f[i-1]:c:f[i]}
 else if(m[1]==='d'){e=$$('#app .dt details')[i];if(e)e.open=true}
 else if(m[1]==='n')e=$$('#app .new li')[i];
 else e=$$('#app .new~.facts')[m[1]==='a'?0:1]?.children[i];
 if(!e)return;
 e.classList.add('found');e.tabIndex=e.matches('button,details')?e.tabIndex:-1;
 const go=()=>e.isConnected&&e.scrollIntoView({block:e.offsetHeight>innerHeight*.6?'start':'center'});
 go();requestAnimationFrame(go);document.fonts?.ready.then(go);
 (e.matches('details')?e.firstElementChild:e).focus({preventScroll:true})}
return{page,land,ask}}
