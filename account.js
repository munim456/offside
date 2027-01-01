/* Offside accounts: log in, sign up, password and account pages. The quiz and the World Cup game's leaderboard need one; everything else works without. */
/* EMAILS: Supabase only emails strangers once the project has its own email sender (custom SMTP).
   Turn this on after that is set up. It shows "Forgot your password?". The reset email must carry the
   code ({{ .Token }}), not a link: a link would open the browser instead of the installed app. */
const EMAILS=true;
function OffsideAccount({$,t,num,panel,toast,DB,render,forget}){
const KEY='offside-me',CODED='offside-reset',NAME=14,DIGITS=8;
let me=null;try{const m=JSON.parse(localStorage.getItem(KEY));if(m?.id)me=m}catch{}
let draft={email:'',pass:'',name:'',no:'10',code:''},busy=false,sent='',stats=null,next='';
const GAMES={referee:[['Log in to play the quiz','কুইজ খেলতে লগ ইন করুন'],['It is free, and you can see your quiz scores on any phone or computer.','এটি ফ্রি, আর যেকোনো ফোন বা কম্পিউটারে কুইজের স্কোর দেখতে পাবেন।']]},FORMS=['login','signup','password'];
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const latin=v=>String(v).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
const here=()=>location.hash.slice(1);
const home=()=>location.origin+location.pathname;
/* Where a reset code was sent. Kept for the hour the code works, because a phone may close the app while the person reads the email. */
const coded=()=>{try{const c=JSON.parse(localStorage.getItem(CODED));return c&&Date.now()-c.at<36e5?c.email:''}catch{return''}};
const setCoded=email=>{try{email?localStorage.setItem(CODED,JSON.stringify({email,at:Date.now()})):localStorage.removeItem(CODED)}catch{}};
const typed=(n,v)=>n==='no'||n==='code'?latin(v).replace(/\D/g,'').slice(0,n==='no'?2:DIGITS):v;
function remember(u){
 const was=JSON.stringify(me);
 me=u&&!u.is_anonymous?{id:u.id,email:u.email||'',name:String(u.user_metadata?.name||'').slice(0,NAME),no:String(u.user_metadata?.number||'10').slice(0,2)}:null;
 if(!me)stats=null;
 try{me?localStorage.setItem(KEY,JSON.stringify(me)):localStorage.removeItem(KEY)}catch{}
 return was!==JSON.stringify(me)}
/* ---------- the shirt ---------- */
const BODY='M84 16C96 30 144 30 156 16L198 34 234 88 200 110 184 92V222Q120 233 56 222V92L40 110 6 88 42 34Z';
const big=n=>{const s=[...n].length;return s>11?19:s>8?23:28};
const shirt=(name,no)=>`<svg class="shirt" viewBox="0 0 240 240" aria-hidden="true"><defs><clipPath id="jersey-cut"><path d="${BODY}"/></clipPath></defs><path d="${BODY}" fill="#6d0f2a"/><g clip-path="url(#jersey-cut)"><path d="M72 0h16v240H72zM112 0h16v240h-16zM152 0h16v240h-16z" fill="#7d1734"/><path d="M0 80L46 114 36 124-10 92ZM240 80L194 114 204 124 250 92Z" fill="#f9c83a"/></g><path d="M84 16C96 30 144 30 156 16" fill="none" stroke="#f9c83a" stroke-width="7"/><path d="M56 92V74M184 92V74" stroke="#4a0819" stroke-width="2" stroke-linecap="round"/><text class="nm" x="120" y="78" font-size="${big(name)}">${esc(name.toLocaleUpperCase('en'))}</text><text class="no" x="120" y="176">${num(esc(no))}</text></svg>`;
const wear=()=>{const s=$('.jersey');if(s)s.innerHTML=shirt(draft.name.trim(),draft.no)};
/* ---------- form parts ---------- */
const field=(id,label,attrs,hint='')=>`<div class="fld"><label for="f-${id}">${t(label)}</label><input id="f-${id}" name="${id}" value="${esc(draft[id])}" aria-describedby="e-${id}${hint?` h-${id}`:''}" ${attrs}>${hint?`<p class="hint" id="h-${id}">${t(hint)}</p>`:''}<p class="err" id="e-${id}"></p></div>`;
const email=()=>field('email',['Email','ইমেইল'],'type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" required');
const pass=(fresh,label=['Password','পাসওয়ার্ড'])=>`<div class="fld"><label for="f-pass">${t(label)}</label><div class="eye"><input id="f-pass" name="pass" type="password" value="${esc(draft.pass)}" autocomplete="${fresh?'new-password':'current-password'}" aria-describedby="e-pass${fresh?' h-pass':''}" autocapitalize="none" spellcheck="false" required><button type="button" id="peek" aria-pressed="false">${t(['Show','দেখান'])}</button></div>${fresh?`<p class="hint" id="h-pass">${t(['At least 8 characters.','কমপক্ষে ৮টি অক্ষর।'])}${EMAILS?'':' '+t(['Save it somewhere safe. It cannot be reset yet if you forget it.','নিরাপদ জায়গায় লিখে রাখুন। ভুলে গেলে এখনো নতুন করে সেট করা যায় না।'])}</p>`:''}<p class="err" id="e-pass"></p></div>`;
const go=label=>`<p class="err all" id="e-all" role="alert"></p><button class="btn wide" id="go">${t(label)}</button>`;
const frame=(title,lead,form,after='')=>{$('#app').innerHTML=`<section class="auth"><div class="jersey">${shirt(draft.name.trim(),draft.no)}</div><div class="in"><h1>${t(title)}</h1><p class="lead">${t(lead)}</p><form novalidate>${form}</form>${after}</div></section>`};
/* ---------- errors, in words people can act on ---------- */
const WRONG={
 invalid_credentials:['all',['The email or password is wrong. Check both and try again.','ইমেইল বা পাসওয়ার্ড ভুল। দুটোই দেখে আবার চেষ্টা করুন।']],
 email_exists:['email',['This email already has an account. Log in instead.','এই ইমেইলে আগেই অ্যাকাউন্ট আছে। লগ ইন করুন।']],
 email_address_invalid:['email',['This email address does not work. Try another one.','এই ইমেইল ঠিকানা কাজ করছে না। অন্যটি দিন।']],
 email_not_confirmed:['email',['Open the link we emailed you first, then log in.','আগে আমাদের ইমেইলের লিংকটি খুলুন, তারপর লগ ইন করুন।']],
 weak_password:['pass',['This password is too easy to guess. Try a longer one.','এই পাসওয়ার্ড সহজে অনুমান করা যায়। আরও লম্বা দিন।']],
 rude_name:['name',['This name has a word we do not allow. Choose another one.','এই নামে এমন শব্দ আছে যা দেওয়া যায় না। অন্য নাম দিন।']],
 same_password:['pass',['This is your current password. Choose a different one.','এটি আপনার এখনকার পাসওয়ার্ড। অন্য একটি দিন।']],
 otp_expired:['code',['This code is wrong or too old. Check the newest email, or send a new code.','কোডটি ভুল বা পুরোনো। সবশেষ ইমেইলটি দেখুন, অথবা নতুন কোড পাঠান।']],
 busy:['all',['Too many tries. Wait a few minutes, then try again.','অনেকবার চেষ্টা হয়েছে। কয়েক মিনিট পরে আবার চেষ্টা করুন।']],
 net:['all',['Could not connect. Check your internet and try again.','সংযোগ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।']],
 other:['all',['That did not work. Try again in a moment.','কাজটি হয়নি। একটু পরে আবার চেষ্টা করুন।']]};
WRONG.user_already_exists=WRONG.email_exists;WRONG.validation_failed=WRONG.email_address_invalid;
function why(e){
 if(WRONG[e.code])return WRONG[e.code];
 if(e.status===429||/rate_limit/.test(e.code||''))return WRONG.busy;
 if(!navigator.onLine||e.name==='AuthRetryableFetchError'||/fetch|load/i.test(e.message||''))return WRONG.net;
 console.warn('Account:',e.code||'',e.message);return WRONG.other}
function show(id,text){
 const e=$('#e-'+id);if(!e)return;e.textContent=text?t(text):'';
 const i=$('#f-'+id);if(i){text?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid');if(text)i.focus()}}
const clear=()=>{for(const k of['email','pass','name','no','code','all'])show(k)};
const CHECK={
 email:()=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(draft.email.trim())||['Enter your full email, like name@example.com.','পুরো ইমেইল লিখুন, যেমন name@example.com।'],
 pass:()=>!!draft.pass||['Enter your password.','পাসওয়ার্ড লিখুন।'],
 newpass:()=>[...draft.pass].length>=8||['Use at least 8 characters.','কমপক্ষে ৮টি অক্ষর দিন।'],
 code:()=>draft.code.length===DIGITS||['Enter all 8 digits from the email.','ইমেইলের ৮টি সংখ্যাই লিখুন।'],
 name:()=>!!draft.name.trim()||['Enter a name for your shirt.','জার্সির জন্য একটি নাম লিখুন।'],
 no:()=>/^[1-9]\d?$/.test(draft.no)||['Choose a number from 1 to 99.','১ থেকে ৯৯-এর মধ্যে একটি নম্বর দিন।']};
/* Runs a form: checks it, shows progress on the button, and puts any error beside its field. */
function form(checks,wait,run,root=$('#app form')){
 root.addEventListener('input',e=>{
  const n=e.target.name;if(!n)return;
  if(n==='no'||n==='code')e.target.value=typed(n,e.target.value);
  draft[n]=e.target.value;show2(n);if(n==='name'||n==='no')wear()});
 const show2=n=>{const e=$('#e-'+n);if(e?.textContent){e.textContent='';$('#f-'+n)?.removeAttribute('aria-invalid')}};
 const eye=root.querySelector('#peek');
 if(eye)eye.onclick=()=>{const i=$('#f-pass'),on=i.type==='password';i.type=on?'text':'password';eye.setAttribute('aria-pressed',on);eye.textContent=t(on?['Hide','লুকান']:['Show','দেখান'])};
 root.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  /* password managers can fill a field without an input event */
  for(const i of root.querySelectorAll('input[name]'))draft[i.name]=typed(i.name,i.value);
  clear();
  const bad=checks.map(k=>[k==='newpass'?'pass':k,CHECK[k]()]).filter(b=>b[1]!==true);
  if(bad.length){for(const b of bad.reverse())show(...b);return}
  const b=root.querySelector('#go'),was=b.textContent;busy=true;b.setAttribute('aria-busy','true');b.textContent=t(wait);
  try{if(!DB)throw Error('fetch');await run()}
  catch(x){const[k,m]=why(x);show($('#e-'+k)?k:'all',m)}
  finally{busy=false;if(b.isConnected){b.removeAttribute('aria-busy');b.textContent=was}}})}
const must=({data,error})=>{if(error)throw error;return data};
function enter(u,text){remember(u);draft={email:'',pass:'',name:'',no:'10',code:''};$('#dlg').open&&$('#dlg').close();
 const to=next||'account';next='';if(here()===to)render(1);else location.hash=to;toast(text)}
/* ---------- pages ---------- */
/* Stands in for the quiz until the person logs in, then brings them back to it. */
function gate(){
 next=here();
 $('#app').innerHTML=`<section class="auth"><div class="jersey">${shirt('',10)}</div><div class="in"><h1>${t(GAMES[next][0])}</h1><p class="lead">${t(GAMES[next][1])}</p><a class="btn wide" href="#signup">${t(['Create an account','অ্যাকাউন্ট খুলুন'])}</a><a class="btn line wide" href="#login">${t(['Log in','লগ ইন'])}</a><p class="swap"><a class="skip" href="#rules">${t(['Read the rules without an account','অ্যাকাউন্ট ছাড়াই নিয়ম পড়ুন'])}</a></p></div></section>`}
/* opens the log in or sign up page, then brings the person back to where they were */
function visit(to){next=here();location.hash=to}
function login(){
 if(me)return account();
 frame(['Log in','লগ ইন'],['Play the quiz, join the World Cup game’s leaderboard, and see your quiz scores on any phone or computer.','কুইজ খেলুন, বিশ্বকাপের খেলার লিডারবোর্ডে নাম তুলুন, আর যেকোনো ফোন বা কম্পিউটারে কুইজের স্কোর দেখুন।'],
  email()+pass()+(EMAILS?`<a class="forgot" href="#password">${t(['Forgot your password?','পাসওয়ার্ড ভুলে গেছেন?'])}</a>`:'')+go(['Log in','লগ ইন']),
  `<p class="swap">${t(['New to Offside?','অফসাইডে নতুন?'])} <a href="#signup">${t(['Create an account','অ্যাকাউন্ট খুলুন'])}</a></p><p class="swap"><a class="skip" href="#${next==='game'?next:'home'}">${t(['Continue without an account','অ্যাকাউন্ট ছাড়াই চালিয়ে যান'])}</a></p>`);
 form(['email','pass'],['Logging in…','লগ ইন হচ্ছে…'],async()=>{
  const u=await DB.login(draft.email.trim(),draft.pass);enter(u,['You are logged in.','আপনি লগ ইন করেছেন।'])})}
const polite=async()=>{if(!await DB.nameOk(draft.name.trim()))throw Object.assign(Error('Rude name'),{code:'rude_name'})};
function signup(){
 if(me)return account();
 if(sent)return posted();
 frame(['Create your account','অ্যাকাউন্ট খুলুন'],['Pick your shirt, then play the quiz and join the World Cup game’s leaderboard. Quiz answers you gave before come with you.','জার্সি বেছে নিন, তারপর কুইজ খেলুন আর বিশ্বকাপের খেলার লিডারবোর্ডে নাম তুলুন। আগে দেওয়া কুইজের উত্তরও সঙ্গে থাকবে।'],
  `<div class="pair">${field('name',['Name on your shirt','জার্সির নাম'],`maxlength="${NAME}" autocomplete="nickname" required`)}${field('no',['Number','নম্বর'],'inputmode="numeric" maxlength="2" autocomplete="off" required')}</div>`+email()+pass(1)+go(['Create account','অ্যাকাউন্ট খুলুন']),
  `<p class="fine">${t(['We save your email, shirt, quiz answers and the times you log in. If you build a team in the game, your shirt name and number show on its leaderboard. By creating an account you agree to the name rules on the Privacy page.','আমরা আপনার ইমেইল, জার্সি, কুইজের উত্তর ও লগ ইনের সময় সংরক্ষণ করি। খেলায় দল গড়লে লিডারবোর্ডে আপনার জার্সির নাম ও নম্বর দেখা যায়। অ্যাকাউন্ট খুললে গোপনীয়তা পাতার নামের নিয়মে আপনি রাজি।'])} <a href="privacy.html">${t(['Privacy','গোপনীয়তা'])}</a></p><p class="swap">${t(['Already have an account?','আগেই অ্যাকাউন্ট আছে?'])} <a href="#login">${t(['Log in','লগ ইন'])}</a></p>`);
 form(['name','no','email','newpass'],['Creating your account…','অ্যাকাউন্ট খোলা হচ্ছে…'],async()=>{
  await polite();
  const mail=draft.email.trim(),r=await DB.signup(mail,draft.pass,{name:draft.name.trim(),number:draft.no},home());
  if(r.done)enter(r.user,['Your account is ready.','আপনার অ্যাকাউন্ট তৈরি।']);
  else{sent=mail;draft.pass='';render(1)}})}
function posted(){
 frame(['Check your email','ইমেইল দেখুন'],['Open the link we sent to finish.','শেষ করতে আমাদের পাঠানো লিংকটি খুলুন।'],
  `<p class="mail">${esc(sent)}</p><p class="hint">${t(['Nothing there after a few minutes? Look in your spam folder.','কয়েক মিনিটেও না এলে স্প্যাম ফোল্ডার দেখুন।'])}</p>`,
  `<button class="btn line wide" id="other">${t(['Use a different email','অন্য ইমেইল দিন'])}</button>`);
 $('#other').onclick=()=>{sent='';render(1)}}
function password(){
 if(me){
  frame(['Choose a new password','নতুন পাসওয়ার্ড দিন'],['You stay logged in on this device.','এই ডিভাইসে আপনি লগ ইন থাকবেন।'],
   `<input class="gone" type="email" autocomplete="username" value="${esc(me?.email)}" tabindex="-1" aria-hidden="true" readonly>`+pass(1,['New password','নতুন পাসওয়ার্ড'])+go(['Save password','পাসওয়ার্ড সংরক্ষণ করুন']),
   `<p class="swap"><a class="skip" href="#account">${t(['Back to your account','অ্যাকাউন্টে ফিরুন'])}</a></p>`);
  draft.name=me.name;draft.no=me.no;wear();
  return form(['newpass'],['Saving…','সংরক্ষণ হচ্ছে…'],async()=>{
   const c=await DB.client(),{user}=must(await c.auth.updateUser({password:draft.pass}));enter(user,['Your new password is saved.','নতুন পাসওয়ার্ড সংরক্ষিত হয়েছে।'])})}
 if(!EMAILS)return login();
 if(coded())return code();
 frame(['Reset your password','পাসওয়ার্ড রিসেট করুন'],['We will email you a code. Type it here, then choose a new password.','ইমেইলে একটি কোড পাঠাব। সেটি এখানে লিখে নতুন পাসওয়ার্ড দিন।'],email()+go(['Email me a code','কোড পাঠান']),
  `<p class="swap"><a href="#login">${t(['Back to log in','লগ ইনে ফিরুন'])}</a></p>`);
 form(['email'],['Sending…','পাঠানো হচ্ছে…'],async()=>{const mail=draft.email.trim();await send(mail);draft.code='';render(1)})}
async function send(mail){const c=await DB.client();must(await c.auth.resetPasswordForEmail(mail));setCoded(mail)}
/* The right code logs the person in, and then they choose the new password. */
function code(){
 const mail=coded();
 frame(['Enter the code','কোডটি লিখুন'],['If this email has an account, an 8-digit code is on its way to it.','এই ইমেইলে অ্যাকাউন্ট থাকলে ৮ সংখ্যার একটি কোড যাচ্ছে।'],
  `<p class="mail">${esc(mail)}</p>`+field('code',['Code from the email','ইমেইলের কোড'],'inputmode="numeric" autocomplete="one-time-code" required',['It works for one hour. Nothing there after a few minutes? Look in your spam folder.','কোডটি এক ঘণ্টা কাজ করে। কয়েক মিনিটেও না এলে স্প্যাম ফোল্ডার দেখুন।'])+go(['Continue','এগিয়ে যান']),
  `<button class="btn line wide" id="again">${t(['Send a new code','নতুন কোড পাঠান'])}</button><button class="quiet" id="other">${t(['Use a different email','অন্য ইমেইল দিন'])}</button>`);
 $('#other').onclick=()=>{if(busy)return;setCoded('');draft.code='';render(1)};
 $('#again').onclick=async()=>{
  const b=$('#again');if(busy)return;busy=true;b.setAttribute('aria-busy','true');clear();
  try{if(!DB)throw Error('fetch');await send(mail);draft.code='';if($('#f-code'))$('#f-code').value='';toast(['We sent a new code. The old one no longer works.','নতুন কোড পাঠানো হয়েছে। আগেরটি আর কাজ করবে না।'])}
  catch(x){show('all',why(x)[1])}
  finally{busy=false;b.removeAttribute('aria-busy')}};
 form(['code'],['Checking…','দেখা হচ্ছে…'],async()=>{
  const u=await DB.login(mail,'',draft.code);setCoded('');draft.code=draft.pass='';remember(u);render(1)})}
function account(){
 if(!me)return login();
 const right=stats?.answered?Math.round(stats.correct/stats.answered*100):0;
 $('#app').innerHTML=`<section class="auth mine"><div class="jersey">${shirt(me.name,me.no)}</div><div class="in"><h1>${esc(me.name)||t(['Your account','আপনার অ্যাকাউন্ট'])}</h1><p class="lead">${esc(me.email)}</p>
 ${stats?.answered?`<h2 class="sub">${t(['Your refereeing','আপনার রেফারিং'])}</h2><dl class="power"><div><dt>${t(['Calls made','সিদ্ধান্ত'])}</dt><dd>${num(stats.answered)}</dd></div><div><dt>${t(['Right','সঠিক'])}</dt><dd>${num(stats.correct)}</dd></div><div><dt>${t(['Accuracy','নির্ভুলতা'])}</dt><dd>${num(right)}%</dd></div></dl>`
  :stats?`<div class="none"><p>${t(['No quiz calls yet. Be the referee and your score shows here.','এখনো কুইজে কোনো সিদ্ধান্ত দেননি। রেফারি হোন, স্কোর এখানে দেখা যাবে।'])}</p><a class="btn" href="#referee">${t(['Start the quiz','কুইজ শুরু করুন'])}</a></div>`:''}
 <div class="list rows"><button id="a-shirt">${t(['Change shirt name and number','জার্সির নাম ও নম্বর বদলান'])}</button><a href="#password">${t(['Change password','পাসওয়ার্ড বদলান'])}</a><a href="privacy.html">${t(['Privacy','গোপনীয়তা'])}</a></div>
 <button class="btn line wide" id="a-out">${t(['Log out','লগ আউট'])}</button><button class="quiet" id="a-del">${t(['Delete my account','আমার অ্যাকাউন্ট মুছুন'])}</button></div></section>`;
 $('#a-shirt').onclick=edit;$('#a-del').onclick=forget;
 $('#a-out').onclick=async()=>{const b=$('#a-out');if(busy)return;busy=true;b.setAttribute('aria-busy','true');try{await DB.logout()}catch(e){console.warn(e.message)}busy=false;remember(null);location.hash='home';toast(['You are logged out.','আপনি লগ আউট করেছেন।'])};
 if(!stats)DB?.score().then(s=>{const y=scrollY;stats=s;if(me&&here()==='account'&&!$('#dlg').open){render();scrollTo(0,y)}}).catch(e=>console.warn('Scores not loaded:',e.message))}
function edit(){
 Object.assign(draft,{name:me.name,no:me.no});
 panel(t(['Your account','আপনার অ্যাকাউন্ট']),t(['Your shirt','আপনার জার্সি']),`<form novalidate class="auth-f"><div class="pair">${field('name',['Name on your shirt','জার্সির নাম'],`maxlength="${NAME}" autocomplete="nickname" required`)}${field('no',['Number','নম্বর'],'inputmode="numeric" maxlength="2" autocomplete="off" required')}</div>${go(['Save shirt','জার্সি সংরক্ষণ করুন'])}</form>`);
 $('#dlg').addEventListener('close',()=>{if(me&&here()==='account')$('.jersey').innerHTML=shirt(me.name,me.no)},{once:true});
 form(['name','no'],['Saving…','সংরক্ষণ হচ্ছে…'],async()=>{
  await polite();
  const c=await DB.client(),{user}=must(await c.auth.updateUser({data:{name:draft.name.trim(),number:draft.no}}));enter(user,['Your shirt is saved.','জার্সি সংরক্ষিত হয়েছে।'])},$('#dlg form'))}
/* ---------- entries elsewhere in the app ---------- */
function button(){
 if(!FORMS.includes(here())&&!GAMES[here()])next='';
 const b=$('#me');if(!b)return;
 b.href=me?'#account':'#login';b.classList.toggle('on',!!me);
 b.setAttribute('aria-label',me?t(['Your account','আপনার অ্যাকাউন্ট']):t(['Log in','লগ ইন']));
 ['login','signup','password','account'].includes(here())?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
 b.innerHTML=me?`<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M13 2q7 5 14 0l11 6-4 10-5-2v18H11V16l-5 2L2 8z"/><text x="20" y="25" text-anchor="middle">${num(esc(me.no))}</text></svg>`
  :`<svg class="who" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/></svg><span>${t(['Log in','লগ ইন'])}</span>`}
const invite=()=>me?'':`<section class="band"><a class="join" href="#signup">${shirt('',10)}<div><h2>${t(['Get your own shirt','নিজের জার্সি নিন'])}</h2><p>${t(['Create an account to play the quiz and join the World Cup game’s leaderboard.','কুইজ খেলতে আর বিশ্বকাপের খেলার লিডারবোর্ডে নাম তুলতে অ্যাকাউন্ট খুলুন।'])}</p></div></a></section>`;
/* A link in an email that is too old or already used comes back with an error in the address. */
const back=new URLSearchParams(location.hash.slice(1));
if(back.get('error_code')){history.replaceState(null,'',location.pathname+'#login');setTimeout(()=>toast(['That link has expired or was already used. Try again.','লিংকটির মেয়াদ শেষ বা আগে ব্যবহার হয়েছে। আবার চেষ্টা করুন।']))}
const kept=()=>{try{return Object.keys(localStorage).some(k=>/^sb-.+-auth-token$/.test(k))}catch{return false}};
DB?.client().then(c=>c.auth.onAuthStateChange((ev,s)=>setTimeout(()=>{
 if(busy)return; // the form that is running will finish the change itself
 if(ev==='PASSWORD_RECOVERY'){remember(s?.user);sent='';if(here()!=='password')location.hash='password';else if(!$('#f-pass'))render(1);return}
 if(ev==='INITIAL_SESSION'||ev==='SIGNED_IN'||ev==='SIGNED_OUT'||ev==='USER_UPDATED'){
  if(ev==='SIGNED_IN'&&s&&!s.user.is_anonymous)sent='';
  /* without internet an old login cannot be renewed yet. It is still kept on this device, so stay logged in */
  if(!s&&ev==='INITIAL_SESSION'&&me&&kept())return;
  const had=!!me;
  if(remember(s?.user)){if([...FORMS,'account'].includes(here())||GAMES[here()]&&had!==!!me)render();else button()}}}))).catch(()=>{});
return{gate,visit,id:()=>me?.id,login,signup,password,account,button,invite,in:()=>!!me,
 fresh(){stats=null},
 forget(){remember(null);setCoded('');if(here()==='account')location.hash='home';else render()}}}
