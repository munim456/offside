/* Offside video check: choose a clip and read the report. offside-watch.js finds the pass and who is who, offside-ai.js does the finding and the sums.
   Everything can still be put right by hand on the report.
   The clip never leaves the device: it is opened from the phone's memory and is gone when the page closes.
   A link is opened by the phone straight from its website, never through a server of ours. The browser only lets the AI read it when
   that website allows it, which YouTube, Facebook and the like do not. For those the page explains the screenshot way instead. */
function OffsideCheck({$,$$,t,num,toast,bn}){
const AI=OffsideAI,OW=OffsideWatch,MAX=1920,RATE=12.5,LONG=20,DEMO='art/check-demo.mp4';
const COL={att:'#f9c83a',def:'#5b86ff',gk:'#f2549b',out:'#ffffff80'};
let S=null,url='',busy='',part=0,job=0,mode='who',zoom=1,eye='clip';
const fresh=(o={})=>({stage:'pick',name:'',demo:false,at:0,...o});
S=fresh();
const m1=v=>num((Math.abs(v)<3?Math.round(Math.abs(v)*10)/10:Math.round(Math.abs(v)*2)/2).toFixed(1).replace(/\.0$/,''));
const metres=v=>t([`about ${m1(v)} m`,`প্রায় ${m1(v)} মিটার`]);
const secs=v=>num(v.toFixed(2))+t([' s',' সে.']);
/* ---------- the page ---------- */
function page(){
 $('#app').innerHTML=`<section class="band"><div class="vhead"><a href="#offside">${t(['The offside rule','অফসাইডের নিয়ম'])}</a><h1>${t(['Offside video check','অফসাইড ভিডিও চেক'])}</h1><p class="lead">${t(['Give a clip. The AI watches it, finds the pass, draws the offside line and writes a report.','একটি ভিডিও দিন। এআই ভিডিও দেখে পাস খুঁজবে, অফসাইড লাইন আঁকবে আর রিপোর্ট দেবে।'])}</p></div><div class="vc" id="vc"></div></section>`;
 draw()}
const pressed=(name,items,on)=>`<div class="seg">${items.map(([k,l])=>`<button data-vc="${name}:${k}" aria-pressed="${k===on}">${t(l)}</button>`).join('')}</div>`;
const list=a=>`<ul class="facts">${a.map(x=>`<li>${t(x)}</li>`).join('')}</ul>`;
function draw(){
 const e=$('#vc');if(!e)return;e.className='vc'+(S.stage==='pick'||S.stage==='help'?'':' wide');
 if(busy)e.innerHTML=`<div class="say" role="status">${t(busy)}</div><progress max="1" value="${part}" aria-label="${t(['Progress','অগ্রগতি'])}"></progress>`;
 else({pick,watching,trim,moment,report,help,unsure})[S.stage](e);
 e.onclick=tap;e.onchange=chosen}
const box=(shot)=>`<label class="drop"><input type="file" id="clip" accept="video/*,image/*"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5l6-3.5v10l-6-3.5zM9 9.5v5M6.5 12h5"/></svg><b>${t(shot?['Choose your screenshot','স্ক্রিনশট বেছে নিন']:['Choose a video','ভিডিও বেছে নিন'])}</b><span>${t(shot?['Or the video, if you have saved it','অথবা ভিডিওটি, যদি সেভ করা থাকে']:['Or a photo or screenshot of the moment','অথবা ওই মুহূর্তের ছবি বা স্ক্রিনশট'])}</span></label>`;
const TYPED={v:''};
const linkBox=()=>`<div class="link"><label for="link">${t(['Or paste a video link','অথবা ভিডিওর লিংক দিন'])}</label><div><input type="url" id="link" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://" value="${TYPED.v.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}"><button class="btn" data-vc="link">${t(['Open','খুলুন'])}</button></div></div>`;
const keys=e=>{const i=e.querySelector('#link');i.oninput=()=>TYPED.v=i.value;i.onkeydown=k=>{if(k.key==='Enter'){k.preventDefault();link()}}};
function pick(e){
 e.innerHTML=`${box()}
 ${linkBox()}
 <button class="btn line" data-vc="demo">${t(['Try it with an example clip','নমুনা ভিডিও দিয়ে দেখুন'])}</button>
 ${list([['Best: a clip from the side of the pitch, like on TV, where you can see pitch lines or grass stripes.','সবচেয়ে ভালো: টিভির মতো মাঠের পাশ থেকে তোলা ভিডিও, যেখানে মাঠের দাগ বা ঘাসের ডোরা দেখা যায়।'],['We never upload or save your clip. The AI works on your device.','ভিডিও আপনার ডিভাইসেই থাকে। আমরা আপলোড বা সেভ করি না।'],['The first check downloads the AI, about 9 MB.','প্রথমবার এআই ডাউনলোড হবে, প্রায় ৯ এমবি।']])}`;keys(e)}
/* ---------- links ---------- */
const SITES=[[/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/,['YouTube','ইউটিউব']],[/(^|\.)(facebook\.com|fb\.watch|fb\.com)$/,['Facebook','ফেসবুক']],[/(^|\.)instagram\.com$/,['Instagram','ইনস্টাগ্রাম']],[/(^|\.)tiktok\.com$/,['TikTok','টিকটক']],[/(^|\.)(x\.com|twitter\.com|t\.co)$/,['X','এক্স']],[/(^|\.)(vimeo\.com)$/,['Vimeo','ভিমিও']],[/(^|\.)(dailymotion\.com|dai\.ly)$/,['Dailymotion','ডেইলিমোশন']],[/(^|\.)(reddit\.com|redd\.it)$/,['Reddit','রেডিট']],[/(^|\.)twitch\.tv$/,['Twitch','টুইচ']]];
const CLOUD=[[/^(drive|docs)\.google\.com$/,['Google Drive','গুগল ড্রাইভ']],[/^photos\.(google\.com|app\.goo\.gl)$/,['Google Photos','গুগল ফটোজ']],[/(^|\.)icloud\.com$/,['iCloud','আইক্লাউড']],[/(^|\.)(1drv\.ms|onedrive\.live\.com|sharepoint\.com)$/,['OneDrive','ওয়ানড্রাইভ']]];
/* what a pasted link is: {kind:'file'|'site'|'cloud'|'bad', url, name} */
function sort(text){
 let u;const m=/https?:\/\/\S+/i.exec(text)?.[0]||text.trim();
 try{u=new URL(/^https?:/i.test(m)?m:'https://'+m)}catch{return{kind:'bad'}}
 if(!u.hostname.includes('.')||/\s/.test(m)||u.username)return{kind:'bad'};
 u.protocol='https:';const h=u.hostname.toLowerCase(),on=l=>l.find(([r])=>r.test(h))?.[1],site=on(SITES),cloud=on(CLOUD);
 if(site)return{kind:'site',url:u.href,name:site};if(cloud)return{kind:'cloud',url:u.href,name:cloud};
 /* Dropbox has an address that gives the file itself */
 if(/^(www\.)?dropbox\.com$/.test(h)){u.hostname='dl.dropboxusercontent.com';u.searchParams.delete('dl');u.searchParams.delete('raw')}
 return{kind:'file',url:u.href,name:[h.replace(/^www\./,''),h.replace(/^www\./,'')]}}
function link(){
 const l=sort(TYPED.v);if(l.kind==='bad'){toast(t(['That is not a link. Copy the whole address, starting with https://','এটি লিংক নয়। https:// সহ পুরো ঠিকানাটি কপি করুন।']));return $('#link')?.focus()}
 drop();if(l.kind==='file'){url=l.url;S=fresh({link:l});watch()}else{S=fresh({stage:'help',link:l});draw()}}
function help(e){
 const l=S.link,n=t(l.name).replace(/[&<]/g,''),site=l.kind==='site',save=l.kind==='cloud';
 const why=site?t([`The AI cannot open ${n} videos directly`,`এআই সরাসরি ${n} ভিডিও খুলতে পারে না`]):save?t([`Save the video from ${n} first`,`আগে ${n} থেকে ভিডিওটি সেভ করুন`]):t(['The AI cannot open this link','এআই এই লিংক খুলতে পারছে না']);
 const about=site?t([`${n} does not let other apps read its videos. But the AI can check a screenshot of the moment.`,`${n} অন্য অ্যাপকে তার ভিডিও পড়তে দেয় না। তবে ওই মুহূর্তের স্ক্রিনশট এআই যাচাই করতে পারে।`]):save?t([`${n} does not let other apps read videos from a link.`,`${n} লিংক থেকে অন্য অ্যাপকে ভিডিও পড়তে দেয় না।`]):t(['It may not lead straight to a video file, or that website does not let other apps read it. If you can save the video, choose it below. If not, use a screenshot.','লিংকটি হয়তো সরাসরি ভিডিও ফাইলের নয়, অথবা ওই ওয়েবসাইট অন্য অ্যাপকে পড়তে দেয় না। ভিডিওটি সেভ করতে পারলে নিচে থেকে বেছে নিন। না পারলে স্ক্রিনশট দিন।']);
 const steps=save?[['Open the link and download the video to your device.','লিংক খুলে ভিডিওটি আপনার ডিভাইসে ডাউনলোড করুন।'],['Come back here and choose it below.','এখানে ফিরে নিচে থেকে সেটি বেছে নিন।']]:[['Open the video and make it full screen.','ভিডিও খুলে পুরো স্ক্রিনে দেখুন।'],['Pause exactly when the pass is kicked. Wait until the buttons disappear.','পাসে পা লাগার ঠিক মুহূর্তে থামান। বোতামগুলো মিলিয়ে যাওয়া পর্যন্ত অপেক্ষা করুন।'],['Take a screenshot, come back here and choose it below.','স্ক্রিনশট নিন, এখানে ফিরে নিচে থেকে সেটি বেছে নিন।']];
 e.innerHTML=`<div class="call warn" role="status"><strong>${why}</strong><p>${about}</p></div>
 <ol class="shotsteps">${steps.map((s,i)=>`<li><b>${num(i+1)}</b><span>${t(s)}</span></li>`).join('')}</ol>
 <a class="btn" id="out" target="_blank" rel="noopener noreferrer">${t(['Open the video','ভিডিও খুলুন'])}</a>
 ${box(!save)}
 ${matchMedia('(pointer:fine)').matches&&!save?`<p class="fine">${t(['On a computer, you can also copy the screenshot and paste it here with Ctrl+V.','কম্পিউটারে স্ক্রিনশট কপি করে এখানে Ctrl+V দিয়েও পেস্ট করতে পারেন।'])}</p>`:''}
 ${linkBox()}`;
 $('#out').href=l.url;keys(e)}
/* a link that does not open turns into the help page */
const stuck=()=>{const l=S.link;drop();S=fresh({stage:'help',link:l});draw()};
/* ---------- the AI watches the clip by itself ---------- */
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const shut=v=>{if(!v)return;v.onerror=null;v.removeAttribute('src');v.load();v.remove()};
function film(){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';if(S.link)v.crossOrigin='anonymous';v.className='unseen';document.body.append(v);return v}
const open=v=>new Promise((ok,no)=>{const z=setTimeout(()=>no(Error('video')),20000);v.onloadedmetadata=()=>{clearTimeout(z);ok()};v.onerror=()=>{clearTimeout(z);no(Error('video'))};v.src=url;v.load()});
/* Safari says it has jumped a little before the new picture is there */
const jump=(v,at)=>new Promise((ok,no)=>{const late=v.requestVideoFrameCallback&&!window.chrome,z=setTimeout(()=>no(Error('video')),12000);let shown=false,came=false,done=false;const end=()=>{if(done)return;done=true;clearTimeout(z);v.onseeked=null;ok()};if(late)v.requestVideoFrameCallback(()=>{shown=true;if(came)end()});v.onseeked=()=>{came=true;if(!late||shown)end();else setTimeout(end,90)};v.currentTime=at});
const cutter=c=>{const[s,y]=canvas(AI.SIZE,AI.SIZE);y.imageSmoothingQuality='high';return(a,b,pw,ph)=>{const z=Math.min(AI.SIZE/pw,AI.SIZE/ph);y.fillStyle='rgb(114,114,114)';y.fillRect(0,0,AI.SIZE,AI.SIZE);y.drawImage(c,a,b,pw,ph,0,0,Math.floor(pw*z),Math.floor(ph*z));return y.getImageData(0,0,AI.SIZE,AI.SIZE).data}};
const STEP=[['Getting the AI ready…','এআই প্রস্তুত হচ্ছে…'],['Watching the clip…','ভিডিও দেখা হচ্ছে…'],['Finding the pass and the offside line…','পাস ও অফসাইড লাইন খোঁজা হচ্ছে…']];
function watching(e){e.innerHTML=`<div class="pic"><canvas id="live" role="img" aria-label="${t(['Your clip','আপনার ভিডিও'])}"></canvas></div><div class="vc"><div class="say" role="status">${t(STEP[S.step||0])}</div><progress max="1" value="${part}" aria-label="${t(['Progress','অগ্রগতি'])}"></progress><p class="fine" id="left">${left()}</p><button class="btn line" data-vc="new">${t(['Stop','থামান'])}</button></div>`}
/* how long it still takes on this phone, once a few pictures are done */
const left=()=>S.left>0?t([`About ${S.left} seconds left. Keep this page open.`,`আর প্রায় ${num(S.left)} সেকেন্ড লাগবে। পেজটি খোলা রাখুন।`]):t(['Keep this page open. Short clips are quicker.','পেজটি খোলা রাখুন। ছোট ভিডিও তাড়াতাড়ি শেষ হয়।']);
function tell(step,p){part=p;if(S.step!==step){S.step=step;const b=$('#vc .say');if(b&&S.stage==='watching')b.textContent=t(STEP[step])}const b=$('#vc progress');if(b)b.value=p}
async function watch(){
 const me=++job,on=()=>me===job;busy='';mode='';zoom=1;eye='clip';S.stage='watching';S.step=0;part=.02;draw();const v=film();let W,H;
 try{
  await open(v);if(!on())return;if(S.link&&(!v.videoWidth||!v.seekable.length||!v.seekable.end(v.seekable.length-1)))return stuck();if(!v.videoWidth)throw Error('video');
  const all=Number.isFinite(v.duration)?v.duration:LONG;S.length=all;
  if(all>LONG+4&&S.start===undefined){S.stage='trim';return draw()}
  try{await v.play();v.pause()}catch{}
  const k=Math.min(1,MAX/Math.max(v.videoWidth,v.videoHeight)),from=S.start||0,till=Math.min(all,from+LONG);W=Math.round(v.videoWidth*k);H=Math.round(v.videoHeight*k);
  await OW.load();if(!on())return;
  const[c,x]=canvas(W,H),[a,ax]=canvas(480,Math.round(480*H/W)),[b,bx]=canvas(8,8),part_=cutter(c),shots=[];ax.imageSmoothingQuality=bx.imageSmoothingQuality='high';
  const look=async at=>{await jump(v,at);x.drawImage(v,0,0,W,H)},live=s=>{const l=$('#live');if(!l)return;const w=Math.min(960,W),q=w/W;if(l.width!==w){l.width=w;l.height=Math.round(H*q)}const y=l.getContext('2d');y.drawImage(c,0,0,l.width,l.height);if(!s)return;y.lineWidth=1.5;y.strokeStyle='#fff';for(const p of s.people)y.strokeRect(p.x0*q,p.y0*q,(p.x1-p.x0)*q,(p.y1-p.y0)*q);const o=s.balls[0];if(o&&o.s>.4){y.strokeStyle='#f9c83a';y.lineWidth=2.5;y.beginPath();y.arc(o.x*q,o.y*q,8,0,7);y.stroke()}};
  /* how tall people are in this clip decides the size the pictures are read at */
  let tall=0;for(const f of[.02,.35,.7]){await look(from+(till-from)*f);if(!on())return;live();const im=x.getImageData(0,0,W,H),p=(await AI.find(W,H,part_)).filter(q=>!q.ball&&AI.onPitch(im,q));if(!on())return;if(p.length>3){tall=AI.median(p.map(q=>q.y1-q.y0));break}}
  if(!tall){S.stage='unsure';S.why='people';return draw()}
  const size=()=>{const[w,h]=OW.fit(W,H,tall);if(b.width!==w||b.height!==h){b.width=w;b.height=h;bx.imageSmoothingQuality='high'}};size();
  const n=Math.max(1,Math.floor((till-from-.03)*RATE)),began=performance.now();tell(1,.08);
  for(let i=0;i<=n;i++){
   const at=from+.01+i/RATE;await look(at);if(!on())return;ax.drawImage(c,0,0,a.width,a.height);bx.drawImage(c,0,0,b.width,b.height);
   const s=await OW.add(shots,at,ax.getImageData(0,0,a.width,a.height),bx.getImageData(0,0,b.width,b.height),W,H);if(!on())return;live(s);tell(1,.08+.77*i/n);
   if(i>4){const s=Math.ceil((performance.now()-began)/1e3/(i+1)*(n-i+4)/5)*5;if(s<(S.left||1/0)){S.left=s;const e=$('#left');if(e)e.textContent=left()}}
   const l=shots.slice(-6).flatMap(q=>q.people.map(p=>p.y1-p.y0));if(l.length>12){const h=AI.median(l);if(h/tall>1.25||h/tall<.8){tall=h;size()}}
   await new Promise(f=>setTimeout(f))}
  tell(2,.86);
  const r=await OW.decide(shots,async j=>{await look(shots[j].t);live();const im=x.getImageData(0,0,W,H);return{im,found:await AI.find(W,H,part_)}},p=>{if(on())tell(2,.86+.13*p)});if(!on())return;
  if(!r.best){S.stage='unsure';S.why=r.why||'pass';S.at=r.near?shots[r.near.j].t:from;return draw()}
  const m=r.best;await look(shots[m.j].t);if(!on())return;
  S={...fresh({stage:'report',at:shots[m.j].t,demo:S.demo,link:S.link,start:S.start,auto:true,count:r.looked.length}),W,H,pic:c,mask:grass(x.getImageData(0,0,W,H)),people:m.people,who:m.who,dir:m.dir,balls:[],ball:m.ball,guess:!!(m.lost||m.pass.to.guess||m.pass.to.shared),g:m.g,lines:m.lines,from:'pass',then:'plays',half:'opp',keeper:m.keeper?'yes':'no'};
  zoom=innerWidth<900?2:1;draw();centre()
 }catch(err){if(!on())return;console.warn('Offside check',err);if(err.message==='video'){if(S.link)return stuck();return fail(['This phone or browser cannot open that video. Try another clip, or a screenshot of the moment.','এই ফোন বা ব্রাউজার ভিডিওটি খুলতে পারছে না। অন্য ভিডিও বা ওই মুহূর্তের স্ক্রিনশট দিন।'])}
  fail(err.message==='load'||!navigator.onLine?['The AI did not download. Check your internet and try again.','এআই ডাউনলোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।']:['The check stopped. Close other apps and try again.','যাচাই থেমে গেছে। অন্য অ্যাপ বন্ধ করে আবার চেষ্টা করুন।'])
 }finally{shut(v)}}
/* a long clip: which part has the pass? */
function trim(e){
 e.innerHTML=`<div class="pic"><video muted playsinline preload="auto" aria-label="${t(['Your clip','আপনার ভিডিও'])}"></video></div>
 <div class="vc"><p class="say">${t([`This clip is long. Move to just before the pass. The AI watches ${LONG} seconds from there.`,`ভিডিওটি বড়। পাসের ঠিক আগে নিয়ে যান। সেখান থেকে এআই ${num(LONG)} সেকেন্ড দেখবে।`])}</p>
 <input type="range" id="seek" min="0" max="${Math.max(0,S.length-2)}" step="0.1" value="${S.at||0}" aria-label="${t(['Start of the part to check','যে অংশ যাচাই হবে তার শুরু'])}"><span class="slow" id="clock">${secs(S.at||0)}</span>
 <button class="btn" data-vc="here">${t(['Check from here','এখান থেকে যাচাই করুন'])}</button><button class="btn line" data-vc="new">${t(['Choose another clip','অন্য ভিডিও বেছে নিন'])}</button></div>`;
 const v=$('#vc video'),r=$('#seek');if(S.link)v.crossOrigin='anonymous';v.muted=true;v.src=url;v.onloadedmetadata=()=>v.currentTime=S.at||.01;r.oninput=()=>{S.at=+r.value;v.currentTime=S.at;$('#clock').textContent=secs(S.at)}}
/* the clip does not show enough. Saying so is better than guessing */
const WHY={
people:['The AI could not find enough players on grass.','এআই ঘাসের ওপর যথেষ্ট খেলোয়াড় পায়নি।'],
pass:['The AI could not follow the ball from the player who passed to the player who got it.','যে পাস দিয়েছে তার কাছ থেকে যে পাস পেয়েছে তার কাছে বল যাওয়া এআই পুরো দেখতে পায়নি।'],
lines:['The AI could not see enough pitch lines to measure the distance.','দূরত্ব মাপার মতো যথেষ্ট মাঠের দাগ এআই দেখতে পায়নি।'],
way:['The AI could not tell which goal the team was attacking.','দলটি কোন গোলের দিকে আক্রমণ করছিল, এআই বুঝতে পারেনি।'],
teams:['The AI could not tell which player belongs to which team.','কোন খেলোয়াড় কোন দলের, এআই নিশ্চিত হতে পারেনি।']};
function unsure(e){
 e.innerHTML=`<div class="call warn" role="status"><strong>${t(['This clip is not clear enough','এই ভিডিও যথেষ্ট পরিষ্কার নয়'])}</strong><p>${t(WHY[S.why]||WHY.pass)} ${t(['So it will not guess.','তাই আন্দাজে সিদ্ধান্ত দেবে না।'])}</p></div>
 <div class="vc">${list([['Use a clip that starts before the pass and ends when the player gets the ball.','এমন ভিডিও দিন, যা পাসের আগে শুরু আর খেলোয়াড় বল পেলে শেষ।'],['Film from the side of the pitch, with the ball, the last defenders and some pitch lines in the picture.','মাঠের পাশ থেকে তোলা ভিডিও দিন, যেখানে বল, শেষ ডিফেন্ডাররা ও মাঠের কিছু দাগ দেখা যায়।'],['One camera from start to end works best, without replays or cuts.','শুরু থেকে শেষ পর্যন্ত এক ক্যামেরার ভিডিও সবচেয়ে ভালো, রিপ্লে বা কাট ছাড়া।']])}
 <button class="btn" data-vc="new">${t(['Choose another clip','অন্য ভিডিও বেছে নিন'])}</button><button class="btn line" data-vc="back">${t(['Pick the moment yourself','মুহূর্তটি নিজে বেছে নিন'])}</button></div>`}
function moment(e){
 e.innerHTML=`<div class="pic"><video muted playsinline preload="auto" aria-label="${t(['Your clip','আপনার ভিডিও'])}"></video></div>
 <div class="vc"><p class="say">${t(['Stop at the exact moment the pass is kicked.','পাসে পা লাগার ঠিক মুহূর্তে থামান।'])}</p>
 <input type="range" id="seek" min="0" max="1" step="0.01" value="0" aria-label="${t(['Moment in the clip','ভিডিওর মুহূর্ত'])}">
 <div class="time"><button data-vc="step:-1" aria-label="${t(['One picture back','এক ছবি পেছনে'])}">−1</button><button class="btn line" data-vc="play">${t(['Play slowly','ধীরে চালান'])}</button><button data-vc="step:1" aria-label="${t(['One picture forward','এক ছবি সামনে'])}">+1</button></div>
 <span class="slow" id="clock"></span>
 <button class="btn" data-vc="go">${t(['Check this moment','এই মুহূর্ত যাচাই করুন'])}</button><button class="btn line" data-vc="new">${t(['Choose another clip','অন্য ভিডিও বেছে নিন'])}</button></div>`;
 const v=$('#vc video'),r=$('#seek'),b=$('[data-vc=play]');
 const show=()=>{if(!v.isConnected)return;S.at=v.currentTime;if(!r.matches(':active'))r.value=v.currentTime;$('#clock').textContent=secs(v.currentTime)};
 v.onloadedmetadata=()=>{
  /* a website that cannot jump to a moment, or a link that is only sound */
  if(S.link&&(!v.videoWidth||!v.seekable.length||!v.seekable.end(v.seekable.length-1)))return stuck();
  r.max=Number.isFinite(v.duration)?v.duration:60;v.currentTime=Math.min(Math.max(S.at,.001),+r.max)};
 v.onseeked=v.ontimeupdate=show;v.onplay=v.onpause=()=>b.textContent=v.paused?t(['Play slowly','ধীরে চালান']):t(['Stop','থামান']);
 const slow=S.link&&setTimeout(()=>v.isConnected&&v.readyState<1&&stuck(),20000);
 v.onerror=()=>{if(!v.isConnected)return;clearTimeout(slow);if(S.link)return stuck();fail(['This phone or browser cannot open that video. Try another clip, or a screenshot of the moment.','এই ফোন বা ব্রাউজার ভিডিওটি খুলতে পারছে না। অন্য ভিডিও বা ওই মুহূর্তের স্ক্রিনশট দিন।'])};
 r.oninput=()=>{v.pause();v.currentTime=+r.value};
 v.muted=true;if(S.link)v.crossOrigin='anonymous';v.src=url;v.load()}
async function demo(){
 drop();const me=job;busy=['Opening the example…','নমুনা খোলা হচ্ছে…'];part=.3;draw();
 try{const f=await fetch(DEMO);if(!f.ok)throw 0;const b=await f.blob();if(me!==job)return;busy='';url=URL.createObjectURL(b);S=fresh({demo:true});watch()}
 catch{if(me===job)fail(['The example did not load. Check your internet and try again.','নমুনা আসেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'])}}
function fail(m){busy='';S=fresh();draw();toast(t(m))}
/* ---------- choosing ---------- */
function drop(){if(url.startsWith('blob:'))URL.revokeObjectURL(url);url='';job++;busy='';mode='who';zoom=1;eye='clip'}
async function chosen(e){
 const f=e.target.id==='clip'&&e.target.files[0];if(f)await take(f)}
async function take(f){
 drop();
 if(f.type.startsWith('image/')){
  try{const b=await createImageBitmap(f);S=fresh({stage:'report',photo:true});await look(b,b.width,b.height)}
  catch{fail(['That picture did not open. Try another one.','ছবিটি খোলা গেল না। অন্য একটি দিন।'])}return}
 url=URL.createObjectURL(f);S=fresh();watch()}
function tap(e){
 const b=e.target.closest('[data-vc]');if(!b)return;const[k,a]=b.dataset.vc.split(':'),v=$('#vc video');
 if(k==='demo')demo();else if(k==='link')link()
 else if(k==='here'){S.start=S.at||0;watch()}
 else if(k==='new'){drop();S=fresh();draw()}
 else if(k==='back'){job++;S=fresh({stage:'moment',at:S.at,demo:S.demo,link:S.link,start:S.start});mode='who';draw()}
 else if(k==='step'){v.pause();v.currentTime=Math.min(Math.max(0,v.currentTime+a/25),v.duration||60)}
 else if(k==='play'){if(v.paused){if(v.ended||v.currentTime>=v.duration-.05)v.currentTime=0;v.playbackRate=.25;v.play().catch(()=>{})}else v.pause()}
 else if(k==='go'){v.pause();if(v.readyState<2||v.seeking)return toast(t(['The clip is still opening. Try again in a moment.','ভিডিও এখনো খুলছে। একটু পরে আবার চাপুন।']));S.at=v.currentTime;look(v,v.videoWidth,v.videoHeight)}
 else if(k==='eye'){eye=a;if(a!=='clip')mode=S.auto?'':'who';draw();centre()}
 else if(k==='mode'){mode=a||'';eye='clip';if(a==='lines')zoom=1;draw();if(a==='lines')centre();const p=$('#vc .pic'),y=p.getBoundingClientRect().top-$('.top').offsetHeight-10;if(y<0)scrollBy({top:y,behavior:'smooth'})}
 else if(k==='zoom'){if(deep)deep.zoom(+a>0?1.35:1/1.35);else grow(zoom+ +a)}
 else if(k==='next'){const l=S.people.map((p,i)=>i).sort((x,y)=>S.people[x].x0-S.people[y].x0);choose(l[(l.indexOf(S.who)+ +a+l.length)%l.length])}
 else if(k==='turn'){S.dir*=-1;S.people.forEach(p=>{p.at=null});roles();draw()}
 else if(k==='share')share();
 else if(['from','then','half','keeper'].includes(k)){S[k]=a;if(k==='keeper')S.keeperSet=true;draw()}
 if(['mode','eye','turn','from','then','half','keeper'].includes(k))$(`[data-vc="${b.dataset.vc}"]`)?.focus({preventScroll:true})}
/* ---------- the AI looks at one picture ---------- */
const settle=()=>new Promise(r=>setTimeout(r,30));
/* the offside line is drawn on the grass only, so that players stand on top of it */
function grass(im){const[c,x]=canvas(im.width,im.height),d=im.data,m=new ImageData(im.width,im.height);for(let i=0;i<d.length;i+=4)m.data[i+3]=AI.green(d,i)||d[i]+d[i+1]+d[i+2]>560?255:0;x.putImageData(m,0,0);return c}
async function look(src,w,h){
 const me=++job,k=Math.min(1,MAX/Math.max(w,h)),W=Math.round(w*k),H=Math.round(h*k),c=document.createElement('canvas');c.width=W;c.height=H;
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,W,H);
 const say=(m,p)=>{busy=m;part=p;const b=$('#vc progress');if(b&&$('#vc .say').textContent===t(m))b.value=p;else draw()};
 say(['Getting the AI ready…','এআই প্রস্তুত হচ্ছে…'],.05);
 try{
  await AI.load();if(me!==job)return;
  const s=document.createElement('canvas');s.width=s.height=AI.SIZE;const y=s.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';
  const all=await AI.find(W,H,(a,b,pw,ph)=>{const z=Math.min(AI.SIZE/pw,AI.SIZE/ph);y.fillStyle='rgb(114,114,114)';y.fillRect(0,0,AI.SIZE,AI.SIZE);y.drawImage(c,a,b,pw,ph,0,0,Math.floor(pw*z),Math.floor(ph*z));return y.getImageData(0,0,AI.SIZE,AI.SIZE).data},p=>{if(me===job)say(['Finding the players and the ball…','খেলোয়াড় ও বল খোঁজা হচ্ছে…'],.1+p*.75)});
  if(me!==job)return;say(['Reading the shirts and the pitch lines…','জার্সি ও মাঠের দাগ দেখা হচ্ছে…'],.9);await settle();
  const im=x.getImageData(0,0,W,H),people=all.filter(p=>!p.ball&&AI.onPitch(im,p));
  if(people.length<2)return fail(['The AI could not find enough players on grass. Try a clearer clip from the side of the pitch.','এআই ঘাসের ওপর যথেষ্ট খেলোয়াড় পায়নি। মাঠের পাশ থেকে তোলা আরও পরিষ্কার ভিডিও দিন।']);
  const tm=AI.teams(people.map(p=>AI.shirt(im,p)));people.forEach((p,i)=>{p.team=tm.team[i];p.role='out'});
  const lines=AI.lines(im,people),g=AI.guide(lines,people,W,H),mask=grass(im);
  const balls=all.filter(p=>p.ball),old=S;
  S={...fresh({stage:'report',at:old.at,photo:old.photo,demo:old.demo,link:old.link}),W,H,pic:c,mask,people,who:-1,dir:1,balls,ball:AI.ballNear(balls,people)?.at||null,g:g?g.g.map(l=>l.map(p=>[...p])):[[[W*.35,H*.35],[W*.3,H*.8]],[[W*.65,H*.35],[W*.7,H*.8]]],lines:g?g.n:0,from:'pass',then:'plays',half:'opp',keeper:'no'};
  if(g)alone();
  mode=S.auto?'':g?'who':'lines';zoom=innerWidth<900?2:1;busy='';draw();centre()
 }catch(err){if(me!==job)return;console.warn('Offside check',err);busy='';S=url?fresh({stage:'moment',at:S.at,demo:S.demo,link:S.link}):fresh();draw();toast(t(err.message==='load'||!navigator.onLine?['The AI did not download. Check your internet and try again.','এআই ডাউনলোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।']:['The check stopped. Close other apps and try again.','যাচাই থেমে গেছে। অন্য অ্যাপ বন্ধ করে আবার চেষ্টা করুন।']))}}
/* ---------- who is who ---------- */
const cam=()=>AI.camera(S.g,S.people,S.W,S.H);
function roles(){
 const w=S.people[S.who],c=cam();if(!w)return;
 const other=w.team===0?1:w.team===1?0:S.people.filter(p=>p.team===0).length>=S.people.filter(p=>p.team===1).length?0:1;
 S.people.forEach((p,i)=>{if(!p.fixed)p.role=i===S.who?'att':p.team<0?'out':p.team===other?'def':w.team<0?'out':'att'});
 w.role='att';
 if(!S.ballSet)S.ball=AI.ballNear(S.balls,S.people.filter(p=>p.role==='att'&&p!==w))?.at||null;
 if(!c)return;
 /* someone in other colours who is closest to the goal is the goalkeeper */
 const far=S.people.filter(p=>p!==w&&(p.role!=='out'||p.team<0)&&p.y1>c.v[1]+1).sort((a,b)=>AI.ahead(c,AI.foot(a,S.dir),AI.foot(b,S.dir),S.dir))[0];
 if(far&&far.team<0&&!far.fixed&&far.role==='out')far.role='gk';
 if(!S.keeperSet)S.keeper=S.people.some(p=>p.role==='gk')?'yes':'no'}
function choose(i){
 const c=cam();S.people.forEach(p=>{p.at=null});S.who=i;if(c&&!S.dirSet)S.dir=AI.towards(c,S.people.map(p=>({...p,role:p.team<0&&!p.fixed?'':p.role==='out'&&p.fixed?'out':''})),i);
 roles();draw();centre()}
/* a picture without a clip: the one at the ball passes, and the team-mate nearest the goal is the one to check */
function alone(){
 const c=cam(),b=AI.ballNear(S.balls,S.people.filter(p=>p.team>=0));if(!c||!b)return;
 const me=b.by,ok=S.people.filter(p=>p.y1>c.v[1]+1),x=p=>AI.ahead(c,AI.foot(me,1),AI.foot(p,1),1),avg=l=>l.reduce((s,p)=>s+x(p),0)/l.length,a=ok.filter(p=>p.team===me.team),d=ok.filter(p=>p.team===1-me.team);
 if(a.length<2||d.length<2)return;const gap=avg(d)-avg(a),xs=ok.filter(p=>p.team>=0).map(x),odd=ok.filter(p=>p.team<0).map(x),lean=gap/4+(odd.some(v=>v>Math.max(...xs)+3)?.8:0)-(odd.some(v=>v<Math.min(...xs)-3)?.8:0);if(Math.abs(lean)<.5)return;
 S.dir=lean>0?1:-1;const w=a.filter(p=>p!==me).sort((p,q)=>AI.ahead(c,AI.foot(p,S.dir),AI.foot(q,S.dir),S.dir))[0];
 S.who=S.people.indexOf(w);roles();S.auto=true;if(result().need){S.who=-1;S.auto=false;S.people.forEach(p=>p.role='out')}}
/* ---------- the decision ---------- */
function result(){
 const c=cam();if(!c)return{need:'lines'};if(S.who<0)return{need:'who'};
 const j=AI.judge({people:S.people,who:S.who,ball:S.ball,dir:S.dir,cam:c,lines:S.lines,keeper:S.keeper==='yes'});if(j.need)return j;
 let v;
 if(S.half==='own')v='own';else if(j.call==='on')v='on';else if(S.from!=='pass')v=S.from==='defender'?'defender':'restart';else if(j.call==='close')v='close';else v=S.then==='plays'?'off':'left';
 const doubt=[];
 if(!S.ball)doubt.push(['The ball was not found, so the report cannot check it.','বল পাওয়া যায়নি, তাই বলের অবস্থান যাচাই হয়নি।']);
 if(j.odd)doubt.push(['Someone near the line has no team. If they are a defender, choose “Teams” and tap them.','লাইনের কাছে একজনের দল জানা যায়নি। সে ডিফেন্ডার হলে “দল” বেছে তার ওপর ট্যাপ করুন।']);
 if(S.guess)doubt.push(['The clip does not clearly show who the pass was for.','পাসটি কার জন্য ছিল, ভিডিওতে তা পরিষ্কার নয়।']);
 if(S.lines===1)doubt.push(['Only one pitch line was clear.','মাঠের মাত্র একটি দাগ পরিষ্কার ছিল।']);
 if(S.lines===3)doubt.push(['You placed the pitch lines by hand.','মাঠের দাগ আপনি হাতে বসিয়েছেন।']);
 if(S.people[S.who].y1-S.people[S.who].y0<45)doubt.push(['The players are very small in this picture.','ছবিতে খেলোয়াড়েরা খুব ছোট।']);
 if(S.keeper==='no')doubt.push(['No goalkeeper is in the picture, so the report counts the goalkeeper as closer to the goal.','ছবিতে গোলরক্ষক নেই। রিপোর্টে ধরা হয়েছে, গোলরক্ষক গোলের আরও কাছে আছে।']);
 if(j.call!=='close'&&Math.abs(j.margin)<j.tol*2)doubt.push(['The distance is small.','দূরত্ব খুব কম।']);
 return{...j,v,cam:c,doubt,sure:v==='own'||doubt.length===0?2:doubt.length===1?1:0}}
const SAY={
off:['off',['Offside','অফসাইড'],['The player was in an offside position when the ball was played, and then got involved.','বল খেলার মুহূর্তে খেলোয়াড় অফসাইড অবস্থানে ছিল, তারপর খেলায় জড়িয়েছে।'],['Indirect free kick to the defending team, from where the player got involved.','রক্ষণকারী দল পরোক্ষ ফ্রি কিক পাবে, খেলোয়াড় যেখানে খেলায় জড়িয়েছে সেখান থেকে।']],
left:['',['Play on','খেলা চলবে'],['The player was in an offside position but did not get involved. That is not an offence.','খেলোয়াড় অফসাইড অবস্থানে ছিল, কিন্তু খেলায় জড়ায়নি। এটি অপরাধ নয়।'],['No free kick. Play continues.','ফ্রি কিক নেই। খেলা চলবে।']],
on:['',['Onside','অনসাইড'],['The player was not in an offside position when the ball was played.','বল খেলার মুহূর্তে খেলোয়াড় অফসাইড অবস্থানে ছিল না।'],['No free kick. Play continues.','ফ্রি কিক নেই। খেলা চলবে।']],
own:['',['Onside','অনসাইড'],['The player was in their own half. Nobody can be offside there.','খেলোয়াড় নিজের অর্ধে ছিল। সেখানে কেউ অফসাইড হয় না।'],['No free kick. Play continues.','ফ্রি কিক নেই। খেলা চলবে।']],
restart:['',['Play on','খেলা চলবে'],['The ball came directly from a throw-in, corner or goal kick, so there is no offside offence.','বল সরাসরি থ্রো-ইন, কর্নার বা গোল কিক থেকে এসেছে, তাই অফসাইডের অপরাধ নেই।'],['No free kick. Play continues.','ফ্রি কিক নেই। খেলা চলবে।']],
defender:['',['Play on','খেলা চলবে'],['A defender deliberately played the ball, so receiving it is not an offence. A save does not count as this.','ডিফেন্ডার ইচ্ছা করে বল খেলেছে, তাই সেই বল পাওয়া অপরাধ নয়। গোল বাঁচানো এর মধ্যে পড়ে না।'],['No free kick. Play continues.','ফ্রি কিক নেই। খেলা চলবে।']],
close:['close',['Too close to call','খুব কাছাকাছি, নিশ্চিত নয়'],['The distance is smaller than this check can measure. Use “Feet” to place the two dots exactly, or try a clearer clip.','দূরত্ব এত কম যে এই চেক দিয়ে মাপা যায় না। “পা” বেছে বিন্দু দুটি ঠিক জায়গায় বসান, বা আরও পরিষ্কার ভিডিও দিন।'],['Level is onside. In a real match, the referee and VAR decide.','সমান লাইনে থাকলে অনসাইড। আসল ম্যাচে রেফারি ও VAR সিদ্ধান্ত নেন।']]};
function rows(r,flat){
 const n=k=>num(S.people.filter(p=>p.role===k).length),past=(v,what)=>Math.abs(v)<r.tol?t([`Level or too close to tell (${m1(v)} m)`,`সমান বা খুব কাছাকাছি (${m1(v)} মিটার)`]):v>0?t([`Closer to the goal than ${what[0]}, by ${metres(v)}`,`${what[1]} চেয়ে ${metres(v)} গোলের কাছে`]):t([`Not past ${what[0]}. Behind by ${metres(v)}`,`${what[1]} পেছনে, ${metres(v)} দূরে`]);
 return[
 [['Second-last opponent','শেষ থেকে দ্বিতীয় প্রতিপক্ষ'],past(r.m,['the second-last opponent',r.m>0?'শেষ থেকে দ্বিতীয় প্রতিপক্ষের':'শেষ থেকে দ্বিতীয় প্রতিপক্ষের'])],
 [['Ball','বল'],r.b===null?t(flat?['Not found','পাওয়া যায়নি']:['Not found. Choose “Ball” and tap it.','পাওয়া যায়নি। “বল” বেছে ছবিতে বলের ওপর ট্যাপ করুন।']):past(r.b,['the ball','বলের'])],
 [['Restart','এরপর খেলা'],t(SAY[r.v][3])],
 [['How sure','কতটা নিশ্চিত'],`<b>${t([['Low','কম'],['Medium','মাঝারি'],['Good','ভালো']][r.sure])}</b>${r.doubt.map(d=>'<br>'+t(d)).join('')}`],
 [['What the AI saw','এআই যা দেখেছে'],t([`${n('att')} attackers, ${n('def')} defenders, ${n('gk')} goalkeeper, ${S.ball?'the ball':'no ball'}`,`${n('att')} জন আক্রমণকারী, ${n('def')} জন ডিফেন্ডার, ${n('gk')} জন গোলরক্ষক, ${S.ball?'বল':'বল নেই'}`])],
 ...(S.photo?[]:[[['Moment checked','যাচাই করা মুহূর্ত'],secs(S.at)]])]}
const HINT={who:['Tap the player to check.','যাকে যাচাই করবেন, তার ওপর ট্যাপ করুন।'],team:['Tap a player to change them: attacker, defender, goalkeeper, not playing. Tap empty grass to add someone the AI missed.','খেলোয়াড়ের ওপর ট্যাপ করে বদলান: আক্রমণকারী, ডিফেন্ডার, গোলরক্ষক, খেলোয়াড় নয়। এআই কাউকে বাদ দিলে ফাঁকা ঘাসে ট্যাপ করে যোগ করুন।'],ball:['Tap the ball, where it touches the grass.','বল যেখানে ঘাস ছুঁয়েছে, সেখানে ট্যাপ করুন।'],feet:['Drag the two dots to the foot closest to the goal.','বিন্দু দুটি টেনে গোলের সবচেয়ে কাছের পায়ে বসান।'],lines:['Drag the red lines onto two pitch lines or grass stripes that run side to side, like the halfway line.','লাল দাগ দুটি টেনে মাঠের আড়াআড়ি দুটি দাগ বা ঘাসের ডোরার ওপর বসান, যেমন মাঝরেখা।']};
const tools=()=>`${pressed('mode',[['who',['Player','খেলোয়াড়']],['team',['Teams','দল']],['ball',['Ball','বল']],['feet',['Feet','পা']],['lines',['Pitch lines','মাঠের দাগ']]],mode)}`;
const more=()=>`${S.who<0?'':`<button class="btn line" data-vc="turn">${t(['The goal is on the other side','গোল উল্টো দিকে'])}</button>
 ${[['from',['The ball came from','বল এসেছে'],[['pass',['A team-mate','সতীর্থের কাছ থেকে']],['throwin',['Throw-in','থ্রো-ইন']],['corner',['Corner','কর্নার']],['goalkick',['Goal kick','গোল কিক']],['defender',['A defender, on purpose','ডিফেন্ডার ইচ্ছা করে খেলেছে']]]],
 ['then',['Then the player','তারপর খেলোয়াড়'],[['plays',['Played the ball or affected an opponent','বল খেলেছে বা প্রতিপক্ষকে প্রভাবিত করেছে']],['leaves',['Left it alone','ছেড়ে দিয়েছে']]]],
 ['half',['The player was in','খেলোয়াড় ছিল'],[['opp',['The opponents’ half','প্রতিপক্ষের অর্ধে']],['own',['Their own half','নিজের অর্ধে']]]],
 ['keeper',['Is the goalkeeper in the picture?','গোলরক্ষক কি ছবিতে আছে?'],[['yes',['Yes','হ্যাঁ']],['no',['No','না']]]]].map(([k,l,o])=>`<fieldset><legend>${t(l)}</legend>${pressed(k,o,S[k])}</fieldset>`).join('')}`}`;
function report(e){
 e.classList.toggle('auto',!!S.auto);const r=result(),s=SAY[r.v],can=!r.need&&OA.able();if(!can)eye='clip';const old=$('#vc .pic'),at=old&&[old.scrollLeft,old.scrollTop];
 e.innerHTML=`<div class="vc">${can?eyes():''}${eye==='clip'?`<div class="pic${mode==='lines'||mode==='feet'?' hold':''}" tabindex="-1"><canvas role="img" aria-label="${t(['The moment, with the players and the offside line marked','মুহূর্তটি, খেলোয়াড় ও অফসাইড লাইন চিহ্নিত'])}"></canvas></div>`:`<div class="pic solid"><canvas class="note" role="img" aria-label="${t(['The moment in 3D','মুহূর্তটি থ্রিডিতে'])}"></canvas></div>`}
 <div class="near"><div class="seg">${!mode?'':mode==='who'?`<button data-vc="next:-1">${t(['Previous','আগের জন'])}</button><button data-vc="next:1">${t(['Next','পরের জন'])}</button>`:`<button data-vc="mode:${S.auto?'':'who'}">${t(['Done','হয়ে গেছে'])}</button>`}<button data-vc="zoom:-1" aria-label="${t(['Zoom out','ছোট করুন'])}">−</button><button data-vc="zoom:1" aria-label="${t(['Zoom in','বড় করুন'])}">+</button></div>
 ${!mode||mode==='who'&&!S.auto?'':`<p class="say">${t(HINT[mode])}</p>`}
 <p class="fine">${eye==='clip'?'':t(drawn)+' '}${t(['Pinch or use − and + to zoom. Drag to move.','দুই আঙুলে বা − ও + দিয়ে ছোট-বড় করুন। টেনে সরান।'])}</p>
 ${S.who<0?'':`<div class="key">${[['att',['Attackers','আক্রমণকারী']],['def',['Defenders','ডিফেন্ডার']],['gk',['Goalkeeper','গোলরক্ষক']]].map(([k,l])=>`<span><i style="background:${COL[k]}"></i>${t(l)}</span>`).join('')}${r.need?'':[['#f9c83a',['Player checked','যাচাই করা খেলোয়াড়']],['#ff2f4f',r.by==='ball'?['Offside line: the ball','অফসাইড লাইন: বল']:['Offside line','অফসাইড লাইন']]].map(([c,l])=>`<span><i class="bar" style="background:${c}"></i>${t(l)}</span>`).join('')}</div>`}</div>
 ${r.need?`<div class="call warn" role="status"><strong>${t(r.need==='lines'?['Set the pitch lines','মাঠের দাগ বসান']:r.need==='who'?['Tap the player to check','যাকে যাচাই করবেন, তাকে ট্যাপ করুন']:['Mark a defender','একজন ডিফেন্ডার চিহ্নিত করুন'])}</strong><p>${t(r.need==='lines'?['The AI is not sure which way the pitch runs. Drag the two red lines onto pitch lines or grass stripes that run side to side.','মাঠ কোন দিকে গেছে, এআই নিশ্চিত নয়। লাল দাগ দুটি টেনে মাঠের আড়াআড়ি দাগ বা ঘাসের ডোরার ওপর বসান।']:r.need==='who'?['That is the one who gets the pass. The AI then writes the report.','অর্থাৎ যে পাস পেয়েছে। তারপর এআই রিপোর্ট লিখবে।']:['Choose “Teams” and tap the defenders until their boxes are blue.','“দল” বেছে ডিফেন্ডারদের ওপর ট্যাপ করুন, যতক্ষণ না বক্স নীল হয়।'])}</p></div>`
 :`<div class="call ${s[0]}" role="status"><strong>${t(s[1])}</strong><p>${t(s[2])}</p></div>`}
 ${S.auto?'':`<div class="fix"><fieldset><legend>${t(['Something wrong? Fix it here','কিছু ভুল? এখানে ঠিক করুন'])}</legend>${tools()}</fieldset></div>`}</div>
 <div class="rep">${r.need?'':`<h2>${t(['Report','রিপোর্ট'])}</h2><table>${rows(r).map(([h,v])=>`<tr><th scope="row">${t(h)}</th><td>${v}</td></tr>`).join('')}</table>
 <button class="btn" data-vc="share">${t(['Share the report','রিপোর্ট শেয়ার করুন'])}</button>`}
 ${S.auto?`<details class="mend"${S.mend?' open':''}><summary>${t(['Something wrong? Fix it here','কিছু ভুল? এখানে ঠিক করুন'])}</summary><div class="fix"><fieldset><legend>${t(['Fix in the picture','ছবিতে ঠিক করুন'])}</legend>${tools()}</fieldset></div>${more()}</details>`:more()}
 <div class="row">${S.photo?'':`<button class="btn line" data-vc="back">${t(['Pick another moment','অন্য মুহূর্ত বেছে নিন'])}</button>`}<button class="btn line" data-vc="new">${t(['Choose another clip','অন্য ভিডিও বেছে নিন'])}</button></div>
 <p class="fine">${t(['This is a learning tool, not an official decision. The AI can be wrong, and one camera cannot measure like VAR. Check that the boxes, colours and lines look right.','এটি শেখার জন্য, অফিসিয়াল সিদ্ধান্ত নয়। এআই ভুল করতে পারে, আর একটি ক্যামেরা দিয়ে VAR-এর মতো মাপা যায় না। বক্স, রং ও দাগ ঠিক আছে কি না দেখে নিন।'])}</p></div>`;
 size();const p=$('#vc .pic');if(at){p.scrollLeft=at[0];p.scrollTop=at[1]}hands($('#vc .pic:not(.solid) canvas'));angle(r);const d=$('#vc .mend');if(d)d.ontoggle=()=>S.mend=d.open}
/* ---------- three more angles ---------- */
const OA=OffsideAngles;let deep=null;
/* the clip itself first, then the same moment drawn in 3D */
const eyes=()=>`<div class="seg roll eyes" role="group" aria-label="${t(['Camera angle','ক্যামেরা অ্যাঙ্গেল'])}">${[['clip',['Your clip','আপনার ভিডিও']],...OA.ANGLES].map(([k,l])=>`<button data-vc="eye:${k}" aria-pressed="${k===eye}">${t(k==='clip'&&S.photo?['Your picture','আপনার ছবি']:l)}</button>`).join('')}</div>`;
const drawn=['A 3D drawing of this moment, made from your clip. It is not real footage. Side to side places and the distance to the goal are estimates.','এই মুহূর্তের থ্রিডি ছবি, আপনার ভিডিও থেকে আঁকা। এটি আসল ভিডিও নয়। মাঠের আড়াআড়ি জায়গা ও গোলের দূরত্ব আনুমানিক।'];
function angle(r){const g=$('#vc .eyes'),o=g?.querySelector('[aria-pressed=true]');if(o)g.scrollLeft=o.offsetLeft-g.offsetLeft-(g.clientWidth-o.offsetWidth)/2;
 const b=$('#vc .solid');deep=null;if(!b)return;S.look??={};const k=S.look[eye]??={angle:eye,yaw:0,pitch:0,zoom:1};deep=OA.open(b,OA.step(S,r),k,t,num)}
/* ---------- the picture ---------- */
function size(){const c=$('#vc .pic:not(.solid) canvas');if(!c||!S.pic)return;c.style.width=zoom*100+'%';if(c.width!==S.W){c.width=S.W;c.height=S.H}paint(c.getContext('2d'),S.W/Math.max(1,c.clientWidth))}
function centre(){
 const p=$('#vc .pic'),c=$('#vc .pic:not(.solid) canvas');if(!p||!c||!S.people)return;const w=S.people[S.who],k=c.clientWidth/S.W;
 const x=w?(w.x0+w.x1)/2:AI.median(S.people.map(q=>q.x0)),y=w?w.y1:AI.median(S.people.map(q=>q.y1));p.scrollLeft=x*k-p.clientWidth/2;p.scrollTop=y*k-p.clientHeight/2}
/* zooms in and out and keeps the place under the fingers where it is. Without a place, the player being checked stays in the middle */
let later=0;
function grow(z,at){
 const p=$('#vc .pic'),c=$('#vc .pic:not(.solid) canvas');if(!c||!S.pic)return;const old=zoom;zoom=Math.min(6,Math.max(1,z));if(!at){size();return centre()}
 const b=p.getBoundingClientRect(),x=at[0]-b.left,y=at[1]-b.top,k=zoom/old,l=(p.scrollLeft+x)*k-x,m=(p.scrollTop+y)*k-y;c.style.width=zoom*100+'%';p.scrollLeft=l;p.scrollTop=m;clearTimeout(later);later=setTimeout(size,120)}
/* the line through p that runs side to side on the pitch, from the far side of the grass to the bottom of the picture */
function across(c,p){const top=Math.max(0,c.v[1]+1),x=y=>c.v[0]+(p[0]-c.v[0])*(y-c.v[1])/(p[1]-c.v[1]);return[[x(top),top],[x(S.H),S.H]]}
function paint(x,u,clean){
 x.drawImage(S.pic,0,0);const r=result(),c=r.cam||cam(),line=(a,b,col,w)=>{x.strokeStyle=col;x.lineWidth=w*u;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke()};
 if(c&&(r.line||mode==='lines'&&!clean)){
  const o=document.createElement('canvas');o.width=S.W;o.height=S.H;const y=o.getContext('2d');
  if(r.line){
   const[a,b]=across(c,r.line),far=S.dir>0?S.W*9:-S.W*9;y.fillStyle='#d6183c55';y.beginPath();y.moveTo(...a);y.lineTo(a[0]+far,a[1]);y.lineTo(b[0]+far,b[1]);y.lineTo(...b);y.fill();
   const l=(p,col,w)=>{const[s,e]=across(c,p);y.strokeStyle=col;y.lineWidth=w*u;y.beginPath();y.moveTo(...s);y.lineTo(...e);y.stroke()};l(r.at,'#f9c83a',2.5);l(r.line,'#ff2f4f',3)}
  else{y.strokeStyle='#ffffff90';y.lineWidth=u;for(let i=-2;i<4;i+=.125){const[s,e]=across(c,[S.W*i,S.H]);y.beginPath();y.moveTo(...s);y.lineTo(...e);y.stroke()}}
  y.globalCompositeOperation='destination-in';y.drawImage(S.mask,0,0);x.drawImage(o,0,0)}
 S.people.forEach((p,i)=>{const on=i===S.who,sec=p===r.second&&r.v;if(p.role==='out'&&clean)return;x.strokeStyle='#0008';x.lineWidth=(on||sec?5:3.5)*u;x.strokeRect(p.x0,p.y0,p.x1-p.x0,p.y1-p.y0);x.strokeStyle=S.who<0?['#fff','#fff'][p.team]||COL.out:COL[p.role];x.lineWidth=(on||sec?3:1.5)*u;x.strokeRect(p.x0,p.y0,p.x1-p.x0,p.y1-p.y0)});
 if(S.ball){x.strokeStyle='#fff';x.lineWidth=2*u;x.beginPath();x.arc(S.ball[0],S.ball[1]-3*u,9*u,0,7);x.stroke()}
 const dot=(p,col)=>{x.fillStyle=col;x.strokeStyle='#fff';x.lineWidth=2*u;x.beginPath();x.arc(...p,(mode==='feet'||mode==='lines')&&!clean?8*u:4*u,0,7);x.fill();x.stroke()};
 if(r.at){dot(AI.foot(r.second,S.dir),COL.def);dot(r.at,COL.att)}
 if(mode==='lines'&&!clean)for(const l of S.g){line(...l,'#fff',5);line(...l,'#ff2f4f',3);l.forEach(p=>dot(p,'#ff2f4f'))}}
function hands(cv){
 if(!cv)return;const box=cv.parentNode;let two=0,pull=null,slid=false;
 /* two fingers zoom, one finger moves the picture, a mouse can pull it */
 const span=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
 box.addEventListener('touchstart',e=>{two=e.touches.length===2?span(e):0},{passive:true});
 box.addEventListener('touchmove',e=>{if(e.touches.length!==2)return;e.preventDefault();const g=span(e);if(two>0)grow(zoom*g/two,[(e.touches[0].clientX+e.touches[1].clientX)/2,(e.touches[0].clientY+e.touches[1].clientY)/2]);two=g},{passive:false});
 box.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();grow(zoom*Math.exp(-e.deltaY*.01),[e.clientX,e.clientY])},{passive:false});
 box.onpointerdown=e=>{slid=false;if(e.pointerType==='mouse'&&!e.button&&mode!=='lines'&&mode!=='feet')pull=[e.clientX,e.clientY,box.scrollLeft,box.scrollTop]};
 box.onpointermove=e=>{if(!pull)return;if(!e.buttons){pull=null;return}const dx=e.clientX-pull[0],dy=e.clientY-pull[1];if(Math.abs(dx)+Math.abs(dy)>5)slid=true;box.scrollLeft=pull[2]-dx;box.scrollTop=pull[3]-dy};
 box.onpointerup=box.onpointerleave=()=>pull=null;
 const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*S.W,(e.clientY-r.top)/r.height*S.H]},near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);let grab=null;
 const u=()=>S.W/cv.clientWidth,inside=p=>[Math.min(S.W,Math.max(0,p[0])),Math.min(S.H,Math.max(0,p[1]))];
 cv.onpointerdown=e=>{
  if(mode!=='lines'&&mode!=='feet')return;const p=at(e),r=result();
  const pts=mode==='lines'?S.g.flatMap(l=>l.map((q,i)=>({q,put:v=>{l[i]=v;S.lines=3}}))):r.at?[S.people[S.who],r.second].map(o=>({q:AI.foot(o,S.dir),put:v=>{o.at=v}})):[];
  const h=pts.sort((a,b)=>near(a.q,p)-near(b.q,p))[0];if(!h||near(h.q,p)>44*u())return;
  e.preventDefault();cv.setPointerCapture(e.pointerId);grab={...h,dx:h.q[0]-p[0],dy:h.q[1]-p[1]}};
 cv.onpointermove=e=>{if(!grab)return;const p=at(e);grab.put(inside([p[0]+grab.dx,p[1]+grab.dy]));size()};
 cv.onpointerup=cv.onpointercancel=()=>{if(!grab)return;grab=null;if(mode==='lines'&&S.who>=0)roles();draw()};
 cv.onclick=e=>{
  const p=at(e);if(slid||mode==='lines'||mode==='feet')return;
  if(mode==='ball'){S.ball=p;S.ballSet=true;return draw()}
  const d=o=>Math.hypot(Math.max(o.x0-p[0],0,p[0]-o.x1),Math.max(o.y0-p[1],0,p[1]-o.y1))+near(p,[(o.x0+o.x1)/2,(o.y0+o.y1)/2])*.05,i=S.people.map((o,n)=>n).sort((a,b)=>d(S.people[a])-d(S.people[b]))[0],o=S.people[i],hit=o&&d(o)<22*u();
  if(!mode)return;if(mode==='who'){if(hit)choose(i);return}
  if(hit){if(i===S.who)return toast(t(['This is the player being checked.','এই খেলোয়াড়কেই যাচাই করা হচ্ছে।']));const all=['att','def','gk','out'];o.role=all[(all.indexOf(o.role)+1)%4];o.fixed=true}
  else{const c=cam(),h=c?1.8*(p[1]-c.v[1])/c.up:AI.median(S.people.map(q=>q.y1-q.y0));if(!(h>4))return;S.people.push({x0:p[0]-h*.2,x1:p[0]+h*.2,y0:p[1]-h,y1:p[1],team:-1,role:'def',fixed:true,s:1})}
  if(!S.keeperSet)S.keeper=S.people.some(q=>q.role==='gk')?'yes':'no';draw()}}
/* ---------- the report as one picture ---------- */
async function share(){
 const r=result();if(r.need)return;const s=SAY[r.v],strip=v=>v.replace('</b><br>',': ').replace(/<br>/g,' ').replace(/<[^>]+>/g,''),text=`${t(['Offside video check','অফসাইড ভিডিও চেক'])}: ${t(s[1])}. ${t(s[2])}`,link='https://munim456.github.io/offside/#check';
 /* the Android app can only pass on words */
 if(window.OffsideApp)return navigator.share?.({text,url:link});
 const W=1080,pad=48,p=document.createElement('canvas'),x=p.getContext('2d'),font=(w,z)=>x.font=`${w} ${z}px "Anek Bangla",sans-serif`,out=[];let y=0;
 const w=S.people[S.who],q=r.second,cw=Math.min(S.W,Math.max(S.W*.45,(Math.max(w.x1,q.x1)-Math.min(w.x0,q.x0))*1.7)),ch=Math.min(S.H,cw*.62),cx=Math.min(S.W-cw,Math.max(0,(w.x0+q.x1)/2-cw/2)),cy=Math.min(S.H-ch,Math.max(0,(w.y1+q.y1)/2-ch*.55)),ph=Math.round(W*ch/cw);
 const words=(v,wt,z,col,gap,left=pad,wide=W-pad*2)=>{font(wt,z);let l='';const put=()=>{out.push([l,wt,z,col,left,y+=z*1.35]);l=''};for(const a of strip(v).split(' ')){if(l&&x.measureText(l+' '+a).width>wide)put();l+=(l?' ':'')+a}if(l)put();y+=gap};
 y=ph+34;words(t(s[1]),800,68,s[0]==='off'?'#ff8d86':'#f9c83a',4);words(t(s[2]),400,34,'#fff5ef',22);
 for(const[h,v]of rows(r,true)){words(t(h),600,26,'#ecc6cb',-6);words(v,500,32,'#fff5ef',14)}
 words(t(['A learning tool, not an official decision.','শেখার জন্য, অফিসিয়াল সিদ্ধান্ত নয়।'])+' munim456.github.io/offside',400,25,'#ecc6cb',30);
 /* the three drawings under each other's names, in one row */
 let row=[];try{if(OA.able()){await Promise.race([Sim.get(),new Promise((_,no)=>setTimeout(()=>no(Error('slow')),6000))]);row=await OA.stills(OA.step(S,r),484,340,t,num)}}catch(e){console.warn('No 3D picture:',e.message)}
 const at=y;if(row.length)y+=330;
 p.width=W;p.height=Math.ceil(y);x.fillStyle='#4a0819';x.fillRect(0,0,W,y);
 const full=document.createElement('canvas');full.width=S.W;full.height=S.H;paint(full.getContext('2d'),cw/W*2,true);x.drawImage(full,cx,cy,cw,ch,0,0,W,ph);
 for(const[l,wt,z,col,a,b]of out){font(wt,z);x.fillStyle=col;x.fillText(l,a,b)}
 row.forEach((c,i)=>{const g=16,v=(W-pad*2-g*2)/3,X=pad+i*(v+g);x.drawImage(c,X,at,v,v*340/484);font(600,25);x.fillStyle='#fff5ef';x.fillText(t(OA.ANGLES[i][1]),X,at+v*340/484+34)});
 if(row.length){font(400,23);x.fillStyle='#ecc6cb';x.fillText(t(['3D drawings made from the clip, not real footage.','ভিডিও থেকে আঁকা থ্রিডি ছবি, আসল ভিডিও নয়।']),pad,at+300)}
 if(deep)deep.draw();
 const blob=await new Promise(f=>p.toBlob(f,'image/jpeg',.9)),file=new File([blob],'offside-report.jpg',{type:'image/jpeg'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],text})}catch{}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast(t(['The report picture is saved.','রিপোর্টের ছবি সেভ হয়েছে।']))}
/* a screenshot pasted on a computer */
addEventListener('paste',e=>{const f=[...e.clipboardData?.files||[]].find(f=>f.type.startsWith('image/'));if(f&&$('#clip')){e.preventDefault();take(f)}});
addEventListener('resize',()=>S.stage==='report'&&!busy&&(deep?deep.draw():size()));
return{page,result,sort,get state(){return S}}}
