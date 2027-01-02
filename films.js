/* A short film for every rule, told in steps. Each step is one sentence and one moving picture.
   Places are metres on the pitch, the same as in art.js. Times are seconds from the start of the step.
   A step: {d: length, v: pitch picture, z: [x, y, zoom] for the camera, c: [English, Bangla],
     a: people [kit, places [[time, x, y], ...], {p: [[time, drawing, flip], ...], ring, from, to}],
     b: the ball [[time, x, y, height, curve], ...], m: marks on the grass and labels, o: a drawing without the pitch} */
const Film=(()=>{
const {clamp,mix,ease,out,calm}=Art;
const RED='#e0241c',GOOD='#1d8f4a',GOLD='#ffffff',CREAM='#fff5ef',INK='#2b0811';
const LOOK={bad:[RED,'#fff'],good:[GOOD,'#fff'],gold:[GOLD,INK],plain:[CREAM,INK]};
const IDLE={us:'us_stand0',them:'them_stand180',gk:'gk_ready',ref:'ref_stand',as:'as_down'};
const pic=n=>{const i=new Image;i.src='art/'+n+'.webp';i.onload=Art.again;return i},PIC={},get=n=>PIC[n]??=pic(n),ready=i=>i.complete&&i.naturalWidth;
let T=p=>p[0],N=n=>String(n);
/* ---------- the films ---------- */
const FILMS={
field:[
{v:'wide',c:['The pitch is a rectangle. The two long sides are called touchlines. The two short sides are called goal lines.','মাঠ একটি আয়তক্ষেত্র। লম্বা দুই পাশকে বলে টাচলাইন। ছোট দুই পাশকে বলে গোললাইন।'],
 m:[['path',[[0,0],[0,105],[68,105],[68,0],[0,0]],.2,2.4],['tag',['Touchline, 90 to 120 m','টাচলাইন, ৯০ থেকে ১২০ মি.'],4,52,'gold',1.4],['tag',['Goal line, 45 to 90 m','গোললাইন, ৪৫ থেকে ৯০ মি.'],40,14,'plain',2.4]]},
{v:'wide',z:[34,14,2.1],c:['The big box is the penalty area. It goes 16.5 m into the pitch. The small box inside it is the goal area, 5.5 m deep.','বড় বক্সটি পেনাল্টি এলাকা। এটি মাঠের ভেতরে ১৬.৫ মিটার। ভেতরের ছোট বক্সটি গোল এলাকা, গভীরতা ৫.৫ মিটার।'],
 m:[['area',13.84,0,54.16,16.5,'#ffffff66',.4],['area',24.84,0,43.16,5.5,'#ffffff77',2.2],['tag',['Penalty area','পেনাল্টি এলাকা'],50,9,'gold',.8],['tag',['Goal area','গোল এলাকা'],27,3,'plain',2.6]]},
{z:[34,-1,2.5],c:['The goal is 7.32 m wide and 2.44 m high. The posts and the crossbar must be white.','গোলপোস্ট ৭.৩২ মিটার চওড়া ও ২.৪৪ মিটার উঁচু। পোস্ট ও ক্রসবার সাদা হতে হবে।'],
 a:[['gk',[[0,34,1.2]]]],m:[['dist',[30.3,2.4],[37.7,2.4],'7.32 m',.5],['dist',[39.6,0,0],[39.6,0,5.4],'2.44 m',1.6]]},
{z:[25,16,2.2],c:['A line is part of the box it marks. A foul on the line of the penalty area is inside the box, so it is a penalty.','দাগ তার বক্সেরই অংশ। পেনাল্টি এলাকার দাগের ওপর ফাউল হলে সেটি বক্সের ভেতরেই ধরা হয়, তাই পেনাল্টি।'],
 a:[['us',[[0,17,24],[1.6,24,16.4]],{p:[[1.6,'us_fall90'],[2.3,'us_down90']]}],['them',[[0,34,10],[1.2,29,15.4],[1.7,26.4,16.6]],{p:[[1.2,'!them_slide90',1],[2.6,'them_stand180']]}],['ref',[[0,16,14]],{p:[[2.2,'ref_whistle'],[3.2,'ref_side']]}]],
 b:[[0,18.6,22.6],[1.6,25.6,15.2],[2.4,29.5,11]],m:[['path',[[13.84,0],[13.84,16.5],[54.16,16.5],[54.16,0]],0,.5],['tag',['Penalty','পেনাল্টি'],25,12,'bad',2.6]]}],
ball:[
{o:'ballsize',z:[34,24,3],close:1,ball:1,b:[[0,34,24]],m:[['loop',34,24,.13,.137,0,.5,1.8,99,.016],['part',['68 to 70 cm around','চারপাশে ৬৮–৭০ সেমি'],34,24,.2,2.3,1]],
 c:['The ball must be round. Measured around the middle, it is 68 to 70 cm.','বল গোল হতে হবে। মাঝ বরাবর চারপাশের মাপ ৬৮ থেকে ৭০ সেন্টিমিটার।']},
{o:'ballweight',z:[34,24,3],close:1,ball:1,b:[[0,34,24,1.6],[.45,34,24,0]],m:[['grams',.6],['part',['410 to 450 g is right','৪১০–৪৫০ গ্রাম ঠিক'],34,24,.2,2,1]],
 c:['At the start of the match it weighs 410 to 450 grams. That is about the weight of a full tin of beans.','ম্যাচের শুরুতে ওজন ৪১০ থেকে ৪৫০ গ্রাম, প্রায় আধা কেজির একটু কম।']},
{z:[33,18,1.7],c:['If the ball bursts while play is going on, the referee blows the whistle and stops the game.','খেলার মাঝে বল ফেটে গেলে রেফারি বাঁশি বাজিয়ে খেলা থামান।'],
 a:[['us',[[0,20,24],[2,31,18]]],['them',[[0,40,12],[2,35.6,15.6]]],['ref',[[0,40,22],[2,38.6,21]],{p:[[2.3,'ref_whistle',1]]}]],b:[[0,21.6,22.8],[2,33,17],[2.01,33.4,16.8]],m:[['puff',33.4,16.8,2],['tag',['Stop','থামুন'],44,17,'bad',2.6]]},
{z:[34,18,1.7],c:['The referee drops a new ball to start again. The other players stay at least 4 m away until it touches the ground.','রেফারি নতুন বল মাটিতে ফেলে খেলা শুরু করেন। বল মাটি ছোঁয়ার আগে বাকিরা অন্তত ৪ মিটার দূরে থাকে।'],
 a:[['ref',[[0,36.4,16.4]]],['us',[[0,31.6,18.8]],{p:[[0,'us_stand0']]}],['them',[[0,34,12]]],['them',[[0,27.5,14]]],['us',[[0,41,21]]]],b:[[0,34,18,6],[1.6,34,18,6],[2.1,34,18,0],[2.4,34,18,1.2],[2.7,34,18,0]],m:[['circle',34,18,4,.3],['dist',[34,18.4],[38,18.4],'4 m',.8]]}],
players:[
{v:'wide',c:['Each team has up to 11 players on the pitch. One of them must be the goalkeeper.','প্রতি দলে মাঠে সর্বোচ্চ ১১ জন খেলোয়াড় থাকে। তাদের একজন অবশ্যই গোলরক্ষক।'],o2:'teams',m:[['tag',['11 against 11','১১ বনাম ১১'],64,52,'gold',2.4]]},
{v:'wide',c:['A team needs at least seven players. With only six left, the match cannot start or go on.','একটি দলে অন্তত সাতজন লাগবে। ছয়জন হয়ে গেলে ম্যাচ শুরু করা বা চালানো যায় না।'],o2:'six',m:[['tag',['6 left: the match stops','৬ জন বাকি: ম্যাচ বন্ধ'],64,60,'bad',3.4]]},
{v:'wide',z:[10,52,2],c:['A substitute comes on when play has stopped. The player going off has 10 seconds to leave.','খেলা থামলে বদলি খেলোয়াড় নামে। যে উঠে যাচ্ছে, তার হাতে ১০ সেকেন্ড সময়।'],
 a:[['ref',[[0,-3,49]],{p:[[0,'ref_board']]}],['us',[[0,26,62],[2.6,-1.6,57],[3.2,-3,58]],{p:[[3.2,'us_stand180']]}],['us',[[0,-3,54],[3.4,-3,54],[5.4,20,50]]]],m:[['count',10,0,5,7,61]]},
{v:'wide',z:[10,52,2],c:['Too slow? The substitute must wait at least one minute, and then until play stops again. The team plays one short.','দেরি হলে বদলিকে অন্তত এক মিনিট, তারপর খেলা আবার থামা পর্যন্ত অপেক্ষা করতে হয়। ততক্ষণ দল একজন কম নিয়ে খেলে।'],
 a:[['us',[[0,-3,54]],{ring:1}],['them',[[0,18,44]]],['us',[[0,22,58],[5,16,47]]]],b:[[0,20.6,57],[5,14.6,46]],m:[['clock',-1,60,0,5,1],['tag',['Wait 1 minute','১ মিনিট অপেক্ষা'],4,54,'bad',.6]]}],
kit:[
{o:'kit1',d:7,z:[34,40,3],close:1,a:[['us',[[0,34,40]],{look:[34,60]}]],m:[['part',['Shirt with sleeves','হাতাওয়ালা জার্সি'],34.1,40,1.18,.5,1],['part',['Shorts','শর্টস'],33.95,40,.72,1.5,-1],['part',['Socks over shinguards','মোজার নিচে শিনগার্ড'],34.12,40,.3,2.5,1],['part',['Boots or shoes','বুট বা জুতা'],33.88,40,.06,3.5,-1]],c:['Every player wears a shirt with sleeves, shorts, socks, shinguards and football boots or shoes.','প্রত্যেক খেলোয়াড় পরে হাতাওয়ালা জার্সি, শর্টস, মোজা, শিনগার্ড আর বুট বা জুতা।']},
{o:'kit2',z:[34,40,3],close:1,low:.42,a:[['us',[[0,34,40]],{look:[34,60],calm:1}]],m:[['guard',.8],['part',['Shinguard under the sock','মোজার নিচে শিনগার্ড'],34.1,40,.34,1.4,1]],
 c:['Shinguards protect the front of the lower leg. They must be fully covered by the socks.','শিনগার্ড হাঁটুর নিচের সামনের অংশ রক্ষা করে। এগুলো মোজার নিচে ঢাকা থাকতে হবে।']},
{o:'kit3',z:[34,40,3],close:1,low:1.45,a:[['us',[[0,34,40]],{look:[34,60],calm:1}]],m:[['loop',34,40.02,1.53,.085,.03,0,.01,3,.006,1],['tag',['Dangerous','বিপজ্জনক'],34,40,'bad',.8,3],['tag',['Taken off: ready to play','খুলে ফেলেছে: খেলতে পারবে'],34,40,'good',3.2]],
 c:['Anything that could hurt someone, like this chain, must come off. Tape does not make it safe. A small, safe item can stay on if it is firmly covered.','এই চেইনের মতো যা কাউকে আঘাত দিতে পারে, তা খুলতেই হবে। টেপ দিয়ে ঢাকলেও চলবে না। ছোট ও নিরাপদ জিনিস শক্ত করে ঢাকা থাকলে পরা যায়।']},
{z:[34,20,1.6],c:['The two teams wear different colours. Each goalkeeper also wears a colour that is different from the players and the referee.','দুই দলের রং আলাদা হয়। গোলরক্ষকের রংও খেলোয়াড় ও রেফারির থেকে আলাদা হতে হবে।'],
 a:[['us',[[0,22,20]],{p:[[0,'us_stand180']],from:.2}],['us',[[0,27,20]],{p:[[0,'us_stand180']],from:.5}],['ref',[[0,34,20]],{from:1}],['them',[[0,41,20]],{from:1.5}],['them',[[0,46,20]],{from:1.8}],['gk',[[0,52,20]],{p:[[0,'gk_stand']],from:2.4}]],m:[['tag',['Team A','দল ক'],24.5,15,'gold',.8],['tag',['Referee','রেফারি'],34,15,'plain',1.2],['tag',['Team B','দল খ'],43.5,15,'plain',2],['tag',['Goalkeeper','গোলরক্ষক'],52,26.5,'gold',2.7]]}],
referee:[
{z:[33,19,1.7],c:['The referee watches the game and blows the whistle when a rule is broken. Play stops at once.','রেফারি খেলা দেখেন, নিয়ম ভাঙলে বাঁশি বাজান। সঙ্গে সঙ্গে খেলা থামে।'],
 a:[['us',[[0,20,25],[1.8,30,19]],{p:[[1.8,'us_fall90'],[2.6,'us_down90']]}],['them',[[0,39,16],[1.5,34,18.4],[2,32,19]],{p:[[1.5,'!them_slide90',1],[3,'them_stand180']]}],['ref',[[0,42,27],[1.8,38,22.5]],{p:[[2,'ref_whistle'],[3.6,'ref_side',1]]}]],b:[[0,21.6,23.8],[1.8,31.8,17.6],[2.8,36,14]],m:[['tag',['Foul','ফাউল'],42,17.5,'bad',2.2]]},
{d:7,z:[33,16,1.5],c:['Sometimes stopping would hurt the team that was fouled. Then the referee waves both arms forward and lets play go on. This is advantage.','কখনো খেলা থামালে ফাউলের শিকার দলেরই ক্ষতি। তখন রেফারি দুই হাত সামনে বাড়িয়ে খেলা চালিয়ে যেতে বলেন। এর নাম অ্যাডভান্টেজ।'],
 a:[['us',[[0,18,27],[1.3,25,23]],{p:[[1.3,'us_fall90'],[2,'us_down90']]}],['them',[[0,32,21],[1.1,28,22.6],[1.6,26.6,23]],{p:[[1,'!them_slide90',1],[2.8,'them_stand180']]}],['us',[[0,38,24],[2.4,42,17],[4.6,38,6]],{p:[[4.6,'us_kick45',1]]}],['ref',[[0,20,14]],{p:[[1.8,'ref_adv']]}],['gk',[[0,34,1.4]],{p:[[5,'!gk_dive',1]]}]],
 b:[[0,19.6,25.8],[1.3,27,21.6],[2.4,41,15.4,0,3],[4.6,37,4.8],[5.3,31.6,-2]],m:[['tag',['Advantage: play on','অ্যাডভান্টেজ: খেলা চলবে'],22,8,'good',1.9]]},
{z:[36,18,1.9],c:['For bad behaviour the referee shows a card. Yellow is a warning. Red means the player must leave, and nobody can take their place.','খারাপ আচরণে রেফারি কার্ড দেখান। হলুদ মানে সতর্কতা। লাল মানে মাঠ ছাড়তে হবে, আর তার বদলে কেউ নামতে পারবে না।'],
 a:[['ref',[[0,36,16]],{p:[[.4,'ref_yellow'],[2.8,'ref_stand'],[3.2,'ref_red']]}],['them',[[0,30,20],[3.9,30,20],[6,18,27]],{p:[[0,'them_stand0']]}]],m:[['tag',['Yellow card','হলুদ কার্ড'],43,13,'gold',.6,2.8],['tag',['Red card','লাল কার্ড'],43,13,'bad',3.3]]},
{z:[24,20,1.6],c:['If play stops because a player is hurt, that player usually leaves the pitch and can come back one minute after play restarts.','কারও চোটে খেলা থামলে তাকে সাধারণত মাঠ ছাড়তে হয়। খেলা আবার শুরুর এক মিনিট পর সে ফিরতে পারে।'],
 a:[['us',[[0,26,20],[1.8,26,20],[4,-1.4,24]],{p:[[0,'us_down90'],[1.6,'us_stand0'],[4,'us_stand0']]}],['ref',[[0,31,17]],{p:[[.4,'ref_whistle'],[2,'ref_side']]}],['them',[[0,42,20]]],['us',[[0,38,28]]]],m:[['clock',4,17,4,6,1]]}],
officials:[
{z:[14,20,1.7],c:['Two assistant referees run along the sides with a flag. They show when the ball is out and which team gets it.','দুই সহকারী রেফারি পতাকা নিয়ে মাঠের দুই পাশে থাকেন। বল কখন বাইরে গেল আর কোন দল পাবে, তাঁরা দেখান।'],
 a:[['as',[[0,-2.4,24]],{p:[[2.2,'as_side']]}],['them',[[0,17,22]],{p:[[.6,'them_kick90',1],[1.4,'them_stand180']]}],['us',[[0,12,27]]]],b:[[0,15.4,21.4],[.7,15.4,21.4],[2,-4,17]],m:[['tag',['Ball out','বল বাইরে'],6,14,'bad',2.3]]},
{z:[24,18,1.45],c:['They also watch for offside. If a player in an offside position gets involved, the flag goes up.','তাঁরা অফসাইডও দেখেন। অফসাইড অবস্থানের খেলোয়াড় খেলায় জড়ালে পতাকা ওঠে।'],
 a:[['as',[[0,-2.4,17.6]],{p:[[2.9,'as_up']]}],['us',[[0,20,32]],{p:[[.8,'us_kick0'],[1.6,'us_stand0']]}],['us',[[0,34,13],[2.6,33,9]],{ring:1}],['them',[[0,26,19]]],['them',[[0,43,20]]],['gk',[[0,34,1.4]]]],b:[[0,21.6,31],[1,21.6,31],[2.5,33.6,7.6,0,3]],m:[['line',17.7,.9],['tag',['Offside','অফসাইড'],33,3,'bad',2.9]]},
{v:'wide',z:[8,52,2.2],c:['The fourth official looks after substitutions. At the end of each half they show how many extra minutes will be played.','চতুর্থ অফিসিয়াল বদলির কাজ দেখেন। প্রতি অর্ধের শেষে কমপক্ষে কত মিনিট বাড়তি খেলা হবে, তিনি তা দেখান।'],
 a:[['ref',[[0,-1.6,52.5]],{p:[[1,'ref_board']]}],['us',[[0,14,60],[5,12,46]]],['them',[[0,20,44]]]],b:[[0,12.6,58.6],[5,10.6,44.6]],m:[['tag',['+4 minutes','+৪ মিনিট'],-1.6,52.5,'bad',1.2]]},
{z:[34,18,1.7],c:['All of them only help and advise. The referee on the pitch always makes the final decision.','তাঁরা শুধু সাহায্য ও পরামর্শ দেন। শেষ সিদ্ধান্ত সব সময় মাঠের রেফারির।'],
 a:[['ref',[[0,34,18]],{p:[[1.4,'ref_ear'],[3,'ref_side']],ring:1}],['as',[[0,20,20]],{p:[[0,'as_up']]}],['them',[[0,46,14]]],['us',[[0,46,22]]]],m:[['tag',['Final decision','শেষ সিদ্ধান্ত'],34,11,'gold',3]]}],
var:[
{z:[34,14,1.4],c:['VAR is a team of officials who watch the match on screens. They check every goal, penalty and red card.','VAR হলো একদল অফিসিয়াল, যাঁরা স্ক্রিনে ম্যাচ দেখেন। তাঁরা প্রতিটি গোল, পেনাল্টি ও লাল কার্ড যাচাই করেন।'],
 a:[['us',[[0,22,30]],{p:[[.8,'us_kick45'],[1.5,'us_stand0']]}],['us',[[0,33,12],[2.4,37,6]],{p:[[2.4,'us_kick0'],[3.2,'us_cheer']]}],['them',[[0,27,15]]],['them',[[0,44,16]]],['gk',[[0,33,1.4]],{p:[[2.6,'!gk_dive',1]]}],['ref',[[0,52,20]],{p:[[3.4,'ref_ear']]}]],b:[[0,23.6,29],[.9,23.6,29],[2.4,37.6,4.6,0,3],[2.9,36.4,-2]],m:[['tag',['Checking the goal','গোল যাচাই হচ্ছে'],50,12,'gold',3.5]]},
{o:'tv',d:7,z:[34,18,1.7],a:[['us',[[0,33,14],[2,33,14],[3.6,34,9]],{ring:1}],['them',[[0,27,16]]],['them',[[0,46,17]]],['us',[[0,22,30]],{p:[[1.6,'us_kick45'],[2.4,'us_stand0']]}],['gk',[[0,34,1.4]]]],b:[[0,23.6,29],[1.7,23.6,29],[3.6,34.6,7.6,0,3]],m:[['stamp',['Replay','রিপ্লে']],['zone',14.7,4.2],['line',14.7,4],['tag',['Past the line','লাইন পেরিয়ে'],33,9,'gold',4.8]],
 c:['They look at the replay from many cameras. They speak up only if the referee made a clear mistake or missed something serious.','তাঁরা অনেক ক্যামেরায় রিপ্লে দেখেন। রেফারির স্পষ্ট ভুল হলে বা গুরুতর কিছু চোখ এড়ালে তবেই তাঁরা জানান।']},
{z:[12,22,1.9],c:['The referee can go to a screen beside the pitch and look again. The referee, not VAR, decides.','রেফারি মাঠের পাশের স্ক্রিনে গিয়ে আবার দেখতে পারেন। সিদ্ধান্ত রেফারির, VAR-এর নয়।'],
 a:[['ref',[[0,24,22],[2,1.8,22]],{p:[[2,'ref_ear'],[3.4,'ref_tv']]}]],m:[['screen',-3.4,21.6,0]]},
{z:[34,14,1.5],c:['Here the scorer was offside before the goal. The goal is cancelled and the other team gets a free kick.','এখানে গোলদাতা আগেই অফসাইড ছিল। গোল বাতিল, আর অন্য দল ফ্রি কিক পায়।'],
 a:[['ref',[[0,42,22]],{p:[[.6,'ref_tv'],[2.2,'ref_card']]}],['us',[[0,33,12]],{ring:1}],['them',[[0,27,16]]],['them',[[0,46,17]]],['gk',[[0,34,1.6]],{p:[[0,'gk_stand']]}]],m:[['line',14.7,.4],['tag',['No goal','গোল নয়'],36,6,'bad',1.6]]}],
time:[
{o:'half1',v:'wide',o2:'play',b:[[0,34,52],[1,27,58],[2,41,60],[2.9,40,75],[4,28,72],[5,26,48],[6,40,40]],m:[['mins',0,45,.2,5.4,90]],c:['A match has two halves. Each half is 45 minutes long.','একটি ম্যাচে দুই অর্ধ। প্রতি অর্ধ ৪৫ মিনিটের।']},
{o:'rest',v:'wide',o2:'leave',m:[['mins',0,15,.4,5.4,15],['tag',['Half-time','হাফ টাইম'],34,52,'gold',.5]],c:['Between the halves the players rest. The break is 15 minutes at most.','দুই অর্ধের মাঝে খেলোয়াড়েরা বিশ্রাম নেয়। বিরতি সর্বোচ্চ ১৫ মিনিট।']},
{o:'half2',z:[34,22,1.6],a:[['us',[[0,30,21]],{p:[[0,'us_down90'],[4.6,'us_stand0']]}],['ref',[[0,34,20]],{p:[[.2,'ref_whistle'],[1.4,'ref_side']]}],['them',[[0,39,17]]],['us',[[0,26,25]]]],m:[['mins',63,67,.2,5.4,90],['tag',['The clock keeps running','ঘড়ি চলতেই থাকে'],30,22,'gold',1.4]],c:['The clock does not stop for injuries, substitutions, VAR checks or goal celebrations. The referee counts the lost time.','চোট, বদলি, VAR বা গোল উদ্‌যাপনের জন্য ঘড়ি থামে না। নষ্ট সময়টা রেফারি হিসাব করেন।']},
{v:'wide',z:[8,52,2.2],c:['That time is added at the end of each half. The board shows the least that will be played. The referee can add more, but never less.','প্রতি অর্ধের শেষে সেই সময় যোগ হয়। বোর্ডে সবচেয়ে কম সময়টা দেখানো হয়। রেফারি বাড়াতে পারেন, কমাতে পারেন না।'],
 a:[['ref',[[0,-1.6,52.5]],{p:[[.6,'ref_board']]}],['us',[[0,16,62],[5,12,48]]],['them',[[0,22,46]]]],b:[[0,14.6,60.6],[5,10.6,46.6]],m:[['tag',['+5 minutes','+৫ মিনিট'],-1.6,52.5,'bad',.9]]}],
kickoff:[
{v:'wide',z:[34,52.5,2.2],c:['The referee tosses a coin. The winner picks which goal to attack, or takes the kick-off.','রেফারি টস করেন। যে জেতে, সে কোন গোলে আক্রমণ করবে তা বেছে নেয়, অথবা কিক-অফ নেয়।'],
 a:[['ref',[[0,36,52.5]]],['us',[[0,31,59]],{p:[[0,'us_stand0']]}],['them',[[0,31,46]]]],m:[['coin',34,52.5,.6]]},
{v:'wide',c:['Both teams stand in their own half. The other team stays outside the circle, 9.15 m from the ball.','দুই দল নিজের অর্ধে দাঁড়ায়। প্রতিপক্ষ বৃত্তের বাইরে, বল থেকে ৯.১৫ মিটার দূরে থাকে।'],o2:'ready',b:[[0,34,52.5]],m:[['circle',34,52.5,9.15,.6],['dist',[34,52.5],[34,43.35],'9.15 m',1.4]]},
{v:'wide',z:[34,52.5,1.5],c:['After the whistle, one player kicks the ball. It can go in any direction. That player cannot touch it again until someone else does.','বাঁশির পর একজন বলে কিক নেয়। বল যেকোনো দিকে যেতে পারে। অন্য কেউ ছোঁয়ার আগে সে আর বল ছুঁতে পারে না।'],
 a:[['us',[[0,35.6,50.6]],{p:[[1.4,'us_kick90'],[2,'us_stand180']]}],['us',[[0,27,64]],{p:[[2.6,'us_kick0'],[3.2,'us_stand0']]}],['us',[[0,50,60],[1.8,50,60],[5,48,42]]],['them',[[0,40,42]]],['them',[[0,28,41],[1.6,28,41],[3.6,29,54]]],['ref',[[0,46,56]],{p:[[.6,'ref_whistle']]}]],b:[[0,34,52.5],[1.5,34,52.5],[2.6,28.4,62.4],[3,28.4,62.4],[4.8,46.6,42,0,5]]},
{v:'wide',c:['You can even score straight from the kick-off, but only in the other team’s goal. After every goal, the team that let it in kicks off.','কিক-অফ থেকে সরাসরি গোলও হয়, তবে শুধু প্রতিপক্ষের গোলে। প্রতিটি গোলের পর গোল খাওয়া দল কিক-অফ নেয়।'],
 a:[['us',[[0,35.6,53.6]],{p:[[.8,'us_kick90',1],[1.5,'us_stand0'],[3.8,'us_cheer']]}],['gk',[[0,34,14],[2,34,14],[3.4,33,4]]],['them',[[0,24,40]]],['them',[[0,46,40]]]],b:[[0,34,52.5],[1,34,52.5],[3.6,35.6,-1.6,0,14]],m:[['tag',['Goal','গোল'],42,8,'gold',3.7]]}],
inout:[
{z:[3,20,2.6],along:'touch',c:['The ball is touching the line here. It is still in play, even if most of it is outside.','বল এখানে দাগ ছুঁয়ে আছে। বেশির ভাগ বাইরে থাকলেও খেলা চলবে।'],
 a:[['us',[[0,8,30],[2.4,4.4,21.6],[5.6,6,16]]]],b:[[0,6,28.4],[2.4,-.4,20],[3.8,-.5,17.6],[5.6,3.6,13]],b3:[[0,6,28.4],[2.4,-.12,20],[3.8,-.13,17.6],[5.6,3.6,13]],m:[['path',[[0,40],[0,0]],0,.6],['tag',['Still in','এখনো ভেতরে'],5,15,'good',2.2]]},
{z:[3,20,2.6],along:'touch',c:['Now all of the ball is over the line. Play stops, and the other team gets the ball.','এবার পুরো বল দাগ পেরিয়েছে। খেলা থামবে, বল পাবে অন্য দল।'],
 a:[['us',[[0,8,30],[2.4,3.6,22]]],['as',[[0,-3.4,27]],{p:[[2.5,'as_up']]}]],b:[[0,6,28.4],[2.6,-2.8,18]],b3:[[0,6,28.4],[2.6,-.95,19]],m:[['path',[[0,40],[0,0]],0,.6],['tag',['Out','বাইরে'],3,13,'bad',2.5]]},
{z:[6,20,2],c:['The air counts too. If the ball flies over the line and curls back, it was already out.','বাতাসেও একই নিয়ম। বল দাগের বাইরে উড়ে আবার ফিরে এলেও, সেটি আগেই বাইরে চলে গেছে।'],
 a:[['us',[[0,6,33]],{p:[[.6,'us_kick0'],[1.3,'us_stand0']]}],['us',[[0,14,14]]]],b:[[0,4.4,32],[.7,4.4,32],[1.8,-4,22,5],[3.2,9,10,0,0]],m:[['path',[[0,40],[0,0]],0,.6],['tag',['Out','বাইরে'],4,20,'bad',1.9]]},
{z:[34,8,1.9],c:['If the ball hits a post, the crossbar or a corner flag and stays on the pitch, play goes on.','বল পোস্ট, ক্রসবার বা কর্নার পতাকায় লেগে মাঠেই থাকলে খেলা চলে।'],
 a:[['us',[[0,44,20]],{p:[[.6,'us_kick0'],[1.4,'us_stand0']]}],['us',[[0,24,14],[2,24,14],[3.2,28,9]],{p:[[3.2,'us_kick0']]}],['gk',[[0,34,1.4]],{p:[[1.2,'!gk_dive',1]]}],['them',[[0,39,10]]]],b:[[0,42.4,19],[.7,42.4,19],[1.7,30.2,.3,1.4],[3.1,28.6,7.6]],m:[['puff',30.2,.3,1.7],['tag',['Play on','খেলা চলবে'],22,6,'good',2]]}],
goal:[
{z:[34,1,2.7],along:'goal',c:['Part of the ball is still on the goal line. This is not a goal yet.','বলের কিছু অংশ এখনো গোললাইনের ওপর। এটি এখনো গোল নয়।'],
 a:[['them',[[0,40,8],[1.8,37,3]],{p:[[1.8,'them_stand180']]}]],b:[[0,33,14],[1.8,34,-.5],[2.2,34,-.7]],b3:[[0,33,12],[1.8,34,-.08],[2.2,34,-.1]],m:[['path',[[24,0],[44,0]],.3,.6],['tag',['Not a goal','গোল নয়'],34,6.5,'bad',2.2]]},
{z:[34,1,2.7],along:'goal',c:['Now the whole ball is over the line, between the posts and under the bar. Goal!','এবার পুরো বল দাগ পেরিয়েছে, দুই পোস্টের মাঝে আর বারের নিচে। গোল!'],
 a:[['us',[[0,28,8]],{p:[[2,'us_cheer']]}]],b:[[0,33,14],[1.9,34.4,-2.6]],m:[['path',[[24,0],[44,0]],.3,.6],['tag',['Goal','গোল'],34,6.5,'gold',2]]},
{z:[34,10,1.7],c:['A goal does not count if the scoring team broke a rule first, such as a push, a handball or offside.','গোল করা দল আগে নিয়ম ভাঙলে গোল হবে না। যেমন ধাক্কা, হ্যান্ডবল বা অফসাইড।'],
 a:[['us',[[0,30,18],[1.2,33,11],[2.4,34,8]],{p:[[2.4,'us_kick0'],[3.2,'us_stand0']]}],['them',[[0,38,10],[1.2,36,10.4]],{p:[[1.3,'!us_none'],[1.3,'them_slide90']]}],['gk',[[0,33.6,1.4]],{p:[[2.6,'!gk_dive']]}],['ref',[[0,47,14]],{p:[[1.7,'ref_whistle',1],[3.4,'ref_side']]}]],b:[[0,36,16],[1.4,35,9],[2.4,35,6.8],[3,36,-2.2]],m:[['tag',['Foul first: no goal','আগে ফাউল: গোল নয়'],36,4,'bad',3.1]]},
{o:'shootout',d:8,z:[34,8,2],a:[['us',[[0,37,17],[1.2,34.6,11.9]],{p:[[1.2,'us_kick0'],[2.2,'us_cheer']],to:3.8}],['them',[[0,37,17],[4,37,17],[5.2,34.6,11.9]],{p:[[5.2,'them_kick0'],[6.2,'them_stand180']],from:3.8,stay:1}],['gk',[[0,34,0]],{p:[[1.35,'!gk_dive']],to:3.8}],['gk',[[0,34,0]],{p:[[5.35,'!gk_dive']],from:3.8,stay:1}],['ref',[[0,24,7]],{p:[[.2,'ref_whistle'],[2.4,'ref_side']]}]],b:[[0,34,11],[1.3,34,11],[2,31,-1.6,3],[3.79,31,-1.6],[3.8,34,11],[5.3,34,11],[5.95,35.8,.3,2],[6.6,38.4,4]],m:[['pips',[1.9,6]],['tag',['Winner','জয়ী'],24,9,'gold',6.6]],c:['If a cup match must have a winner, it can go to penalties. Each team takes five kicks. If it is still level, they go on one kick each.','কাপ ম্যাচে জয়ী দরকার হলে টাইব্রেকার হতে পারে। প্রতি দল পাঁচটি করে কিক নেয়। তবু সমান থাকলে একটি করে কিক চলতে থাকে।']}],
offside:[
{z:[34,14,1.5],c:['<b>Find the line</b> The goalkeeper is usually the last defender. The next one sets the line.','<b>লাইন খুঁজুন</b> সাধারণত গোলরক্ষকই শেষজন। তার আগের ডিফেন্ডারের সমান্তরালে লাইন।'],
 a:[['gk',[[0,34,1.4]]],['them',[[0,26,16]],{ring:1}],['them',[[0,46,20]]],['us',[[0,38,10]]],['us',[[0,24,32]]]],b:[[0,25.6,31]],m:[['line',14.7,2.1],['tag',['Second-last','শেষ থেকে দ্বিতীয়'],23,10,'plain',2.9]],
 wall:6.6,cine:[{t:[0,6.6],at:[[21.8,37,1.35],[18.5,28,1.9],[19.4,21.4,1.9]],to:[[26.5,24,1.2],[27.5,16.5,1],[28.6,14.6,.85]],f:[[26,16,1]],fov:[40,38],even:1}]},
{z:[34,14,1.5],c:['<b>Freeze the pass</b> The attacker is past the line, so this is an offside position. That alone is not an offence.','<b>পাসের মুহূর্ত ধরুন</b> আক্রমণকারী লাইন পেরিয়ে আছে, তাই অফসাইড অবস্থান। শুধু এটুকু অপরাধ নয়।'],
 a:[['gk',[[0,34,1.4]]],['them',[[0,26,16]]],['them',[[0,46,20]]],['us',[[0,38,10]],{ring:1}],['us',[[0,24,32]],{hit:1.6,p:[[1,'us_back0'],[1.6,'us_kick0']]}]],b:[[0,25.6,31],[1.6,25.6,31],[3.2,39.2,6.6,0,3]],m:[['line',14.7,2.5],['zone',14.7,3.5],['tag',['Offside position','অফসাইড অবস্থান'],42,5,'plain',4.6]],
 wall:8,warp:[[0,.5],[1.7,1.56],[2.2,1.64],[8,1.66]],cine:[{t:[0,2.1],at:[[28.6,28.7,.5],[28,28.6,.62]],to:[[25.2,31.4,.75],[25.3,31.2,.7]],f:[[25.2,31.3,.5]],fov:[40,34],blur:2},
  {t:[2.1,7.2],at:[[21.2,35.6,1.5],[18.8,27,2.3],[19.4,20,2.2],[20.6,17.1,1.9]],to:[[26,24,1.1],[27.5,17,.9],[31.5,13.4,.95],[32.4,12.6,1]],f:[[24.5,31.5,1],[27,16,1],[37,11,1],[38,10,1]],fov:[44,33],even:1}]},
{z:[34,14,1.5],c:['<b>They join in: offside</b> They play the ball. The other team gets an indirect free kick.','<b>খেলায় জড়াল: অফসাইড</b> সে বল খেলল। অন্য দল পরোক্ষ ফ্রি কিক পায়।'],
 a:[['gk',[[0,34,1.4]]],['them',[[0,26,16]]],['them',[[0,46,20]]],['us',[[0,38,10],[1.6,38.6,8]],{ring:1,hit:1.6,p:[[1.6,'us_kick0'],[2.4,'us_stand0']]}],['us',[[0,24,32]],{p:[[0,'us_stand0']]}],['as',[[0,-1,15.7]],{extra:1,p:[[0,'as_down'],[2.9,'as_up']]}]],b:[[0,25.6,31],[1.6,39.2,6.6,0,3],[2.3,36.6,1.6]],m:[['zone',14.7,0],['line',14.7,-3],['tag',['Offside','অফসাইড'],42,3,'bad',3.3,4.2],['tag',['Offside','অফসাইড'],-1,15.7,'bad',5.3,'side','film']],
 wall:8,warp:[[0,.1],[1.4,1.05],[3,1.62],[4.2,2.5],[8,5]],cine:[{t:[0,4.2],at:[[36.2,16.4,1.5],[36.3,13.8,1.25],[35.6,12.2,1.1]],to:[[37.6,9,1.5],[38.6,8,1.15],[38,6,1]],f:[[38.4,9,1],[38.6,8,1]],fov:[46,38],even:1},{t:[4.2,8],at:[[5.6,12.1,1.3],[4.6,12.9,1.45]],to:[[-1,15.5,1.45],[-1,15.5,1.6]],f:[[-1,15.7,1.5]],fov:[36,32],blur:2.2,even:1}]},
{z:[34,16,1.5],c:['<b>Level is fine</b> Running past the line after the pass is fine too.','<b>সমান লাইনে সমস্যা নেই</b> পাসের পরে দৌড়ে লাইন পেরোলেও সমস্যা নেই।'],
 a:[['gk',[[0,34,1.4]],{p:[[3,'!gk_dive']]}],['them',[[0,26,16]]],['them',[[0,46,20]]],['us',[[0,38,16],[1.2,38,16],[2.9,37,7]],{ring:1,hit:2.9,p:[[2.9,'us_kick0']]}],['us',[[0,24,32]],{hit:1.1,p:[[1.1,'us_kick0'],[1.9,'us_stand0']]}]],b:[[0,25.6,31],[1.1,25.6,31],[2.9,37,6.4,0,3],[3.5,35.9,-1.4,1]],m:[['line',14.7,.9],['tag',['Level','সমান লাইনে'],42,9,'plain',2.5,4.2],['tag',['Play on','খেলা চলবে'],42,9,'good',6.3]],
 wall:8.6,warp:[[0,.2],[1.6,1.06],[2.2,1.13],[4.1,1.18],[5,1.8],[6.4,2.88],[7.2,3.15],[8.6,4.4]],cine:[{t:[0,4.1],at:[[49.5,20.5,2.3],[48.5,16.6,2.2]],to:[[36.5,17,1],[35.5,15.8,1]],f:[[38,16,1]],fov:[38,32],even:1},{t:[4.1,8.6],at:[[40.9,20.2,1.4],[40.2,13,1.3],[39.6,10.6,1.45]],to:[[37.6,13,1],[36.9,6.5,.9],[35.8,1,1.1]],f:[[37.8,13,1],[37,7,1],[36.6,5,1]],fov:[46,42],blur:1.2,even:1}]},
{z:[12,17,1.6],c:['<b>Some restarts are safe</b> No offside straight from a throw-in, goal kick or corner, or in your own half.','<b>কিছু সময় অফসাইড নেই</b> থ্রো-ইন, গোল কিক বা কর্নার থেকে সরাসরি, কিংবা নিজের অর্ধে।'],
 a:[['us',[[0,-.6,22]],{p:[[0,'us_throw90'],[1,'us_thrown90'],[1.7,'us_stand0']]}],['us',[[0,14,9],[2.2,15,8]],{ring:1}],['them',[[0,20,18]]],['them',[[0,28,20]]],['gk',[[0,33,1.4]]]],b:[[0,.4,21.4,6.4],[1,.4,21.4,6.4],[2.2,15.6,7,0,3]],m:[['line',16.7,.8],['tag',['Play on','খেলা চলবে'],19,3,'good',4.2]],
 wall:7.4,warp:[[0,0],[1.5,.95],[2.5,1.35],[3.9,2.2],[7.4,4.4]],cine:[{t:[0,2.5],at:[[-3.5,25.6,2],[-2.9,24.9,1.95]],to:[[5.5,15.5,1.35],[6.5,14,1.5]],f:[[-.6,22,1.5],[2,19,1.5]],fov:[46,42],even:1},{t:[2.5,7.4],at:[[20.3,14.5,1.3],[19.2,12.6,1.35]],to:[[13.4,8.8,1.4],[14.9,7.9,1]],f:[[14.6,8.4,1]],fov:[44,36],even:1}]}],
fouls:[
{z:[33,18,2],c:['A careless trip or push is a foul. The other team gets a free kick, but there is no card.','অসাবধানে ল্যাং মারা বা ধাক্কা দেওয়া ফাউল। অন্য দল ফ্রি কিক পায়, তবে কার্ড হয় না।'],
 a:[['us',[[0,23,23],[1.6,31,18.6]],{p:[[1.6,'us_fall90'],[2.4,'us_down90']]}],['them',[[0,37,15],[1.6,33.6,17.4]],{p:[[1.5,'them_kick90',1],[2.2,'them_stand180']]}],['ref',[[0,42,20]],{p:[[1.9,'ref_whistle'],[3,'ref_side',1]]}]],b:[[0,24.4,22],[1.6,32.8,17],[2.8,37,13]],m:[['tag',['Free kick, no card','ফ্রি কিক, কার্ড নয়'],33,12,'plain',2.2]]},
{z:[33,18,2],c:['If the player does not care about the danger, that is reckless. It is a free kick and a yellow card.','বিপদের তোয়াক্কা না করে চ্যালেঞ্জ করলে সেটি বেপরোয়া। ফ্রি কিকের সঙ্গে হলুদ কার্ড।'],
 a:[['us',[[0,22,23],[1.4,30,18.6]],{p:[[1.4,'us_fall90'],[2.1,'us_down90']]}],['them',[[0,42,15],[1,36,17],[1.7,32,18.4]],{p:[[.9,'!them_slide90',1],[2.8,'them_stand180']]}],['ref',[[0,42,22],[2.4,42,22],[3,40,20]],{p:[[1.6,'ref_whistle'],[3,'ref_yellow']]}]],b:[[0,23.4,22],[1.4,31.8,17],[2.6,28,11]],m:[['tag',['Yellow card','হলুদ কার্ড'],42,14,'gold',3.1]]},
{z:[33,18,2],c:['Using far too much force can badly hurt someone. That is a red card, and the team plays with one player fewer.','অতিরিক্ত শক্তিতে আঘাত করলে কেউ গুরুতর আহত হতে পারে। এতে লাল কার্ড, আর দল একজন কম নিয়ে খেলে।'],
 a:[['us',[[0,24,22],[1.2,30.4,18.6]],{p:[[1.2,'us_fall90'],[1.7,'us_down90']]}],['them',[[0,46,14],[.7,38,16.6],[1.4,31.6,18.4],[2.8,31.6,18.4],[2.81,35,17],[4,35,17],[6,48,24]],{p:[[.6,'!them_slide90',1],[2.5,'them_stand0']]}],['ref',[[0,42,22]],{p:[[1.4,'ref_whistle'],[2.8,'ref_red']]}]],b:[[0,25.4,21],[1.2,32,17],[2,24,9]],m:[['puff',31,18,1.25],['tag',['Red card','লাল কার্ড'],42,14,'bad',2.9]]},
{z:[36,16,2.1],c:['Handball: it is a foul if the hand moves to the ball, or if the arm is held out and makes the body bigger. Not every touch is a foul.','হ্যান্ডবল: হাত বলের দিকে গেলে, বা হাত ছড়িয়ে শরীর বড় করলে ফাউল। সব স্পর্শই ফাউল নয়।'],
 a:[['us',[[0,27,24]],{p:[[.7,'us_kick45'],[1.4,'us_stand0']]}],['them',[[0,38,14]],{p:[[1,'them_hand180']]}],['ref',[[0,46,20]],{p:[[1.8,'ref_whistle']]}]],b:[[0,28.6,23],[.8,28.6,23],[1.6,35,14.2,5.4],[2.6,31,17]],b3:[[0,28.6,23],[.8,28.6,23],[1.6,35,14.2,3.2],[2.6,31,17]],m:[['puff',35,14.2,1.6,5.4],['tag',['Handball','হ্যান্ডবল'],38,8,'bad',1.8]]},
{z:[34,8,2],c:['The goalkeeper can hold the ball for eight seconds. If it takes longer, the other team gets a corner.','গোলরক্ষক আট সেকেন্ড বল হাতে রাখতে পারে। এর বেশি হলে অন্য দল কর্নার পায়।'],
 a:[['gk',[[0,34,6]],{p:[[0,'gk_hold']]}],['us',[[0,44,14]]],['ref',[[0,24,12]],{p:[[1.6,'ref_card'],[4.6,'ref_side']]}]],m:[['count',8,0,4.4,40,3],['tag',['Corner','কর্নার'],24,7,'bad',4.6]]}],
freekick:[
{z:[36,14,1.5],c:['Most fouls give a direct free kick. You can shoot straight at goal and score.','বেশির ভাগ ফাউলে প্রত্যক্ষ ফ্রি কিক হয়। সরাসরি শট নিয়ে গোল করা যায়।'],
 a:[['us',[[0,43,31],[1,41.6,28]],{p:[[1,'us_back0'],[1.2,'us_kick0'],[3,'us_cheer']]}],['them',[[0,34.6,16.6]],{p:[[0,'them_wall']],hop:1.5}],['them',[[0,36.6,16.8]],{p:[[0,'them_wall']],hop:1.5}],['them',[[0,38.6,17]],{p:[[0,'them_wall']],hop:1.5}],['gk',[[0,32,1.4]],{p:[[2,'!gk_dive',1]]}]],b:[[0,40,26],[1.2,40,26],[2.6,36.4,-1.8,1,7]],m:[['tag',['Goal','গোল'],36,5,'gold',2.7]]},
{z:[36,14,1.5],c:['Some offences, such as offside, give an indirect free kick. The referee holds one arm up. A shot straight in does not count.','অফসাইডের মতো কিছু অপরাধে পরোক্ষ ফ্রি কিক হয়। রেফারি এক হাত উঁচু রাখেন। সরাসরি শটে গোল হয় না।'],
 a:[['us',[[0,43,31],[1,41.6,28]],{p:[[1,'us_back0'],[1.2,'us_kick0'],[2.6,'us_stand0']]}],['ref',[[0,51,22]],{p:[[0,'ref_card']]}],['them',[[0,34.6,16.6]],{p:[[0,'them_wall']]}],['them',[[0,36.6,16.8]],{p:[[0,'them_wall']]}],['gk',[[0,32,1.4]]]],b:[[0,40,26],[1.2,40,26],[2.6,36.4,-1.8,1,7]],m:[['tag',['Nobody touched it: no goal','কেউ ছোঁয়নি: গোল নয়'],36,5,'bad',2.7]]},
{z:[36,14,1.5],c:['If another player touches the ball first, the goal counts.','আগে অন্য কোনো খেলোয়াড় বল ছুঁলে গোল হবে।'],
 a:[['us',[[0,43,31],[1,41.6,28]],{p:[[1,'us_back0'],[1.2,'us_kick90'],[1.9,'us_stand0']]}],['us',[[0,47,26]],{p:[[1.8,'us_kick0'],[3,'us_cheer']]}],['ref',[[0,54,20]],{p:[[0,'ref_card'],[2,'ref_stand']]}],['them',[[0,34.6,16.6]],{p:[[0,'them_wall']]}],['them',[[0,36.6,16.8]],{p:[[0,'them_wall']]}],['gk',[[0,32,1.4]],{p:[[2.3,'!gk_dive',1]]}]],b:[[0,40,26],[1.2,40,26],[1.8,45.6,25],[2.8,36.8,-1.8,1.4,1]],m:[['tag',['Touch','স্পর্শ'],50,18,'plain',1.8],['tag',['Goal','গোল'],36,5,'gold',2.9]]},
{z:[37,20,1.8],c:['Opponents stay 9.15 m from the ball. If three or more make a wall, attackers must keep 1 m away from it.','প্রতিপক্ষ বল থেকে ৯.১৫ মিটার দূরে থাকে। তিন বা বেশি জন দেয়াল বানালে আক্রমণকারীদের দেয়াল থেকে ১ মিটার দূরে থাকতে হয়।'],
 a:[['us',[[0,42,29]]],['them',[[0,34.6,17.4]],{p:[[0,'them_wall']]}],['them',[[0,36.8,16.8]],{p:[[0,'them_wall']]}],['them',[[0,39,16.4]],{p:[[0,'them_wall']]}],['us',[[0,46,16]],{ring:1}]],b:[[0,40,26]],m:[['circle',40,26,9.15,.4],['dist',[40,26],[38.6,17],'9.15 m',.8],['dist',[40.2,18],[44.6,18],'1 m',2.4]]}],
penalty:[
{z:[34,11,1.8],c:['If a defender makes a direct free kick foul inside their own penalty area, the other team gets a penalty.','ডিফেন্ডার নিজের পেনাল্টি এলাকায় প্রত্যক্ষ ফ্রি কিকের ফাউল করলে অন্য দল পেনাল্টি পায়।'],
 a:[['us',[[0,24,20],[1.6,31,11]],{p:[[1.6,'us_fall90'],[2.4,'us_down90']]}],['them',[[0,40,8],[1.3,35,10.4],[1.9,33,11]],{p:[[1.2,'!them_slide90',1],[3,'them_stand180']]}],['gk',[[0,34,1.4]]],['ref',[[0,44,18]],{p:[[2,'ref_whistle'],[3,'ref_point',1]]}]],b:[[0,25.4,18.8],[1.6,32.6,9.4],[2.6,38,5]],m:[['area',13.84,0,54.16,16.5,'#ffffff40',.2],['tag',['Penalty','পেনাল্টি'],34,6,'bad',2.6]]},
{z:[34,12,1.5],c:['The ball goes on the spot, 11 m from goal. Everyone except the kicker and the goalkeeper waits outside the box and behind the ball.','বল বসে গোল থেকে ১১ মিটার দূরের স্পটে। কিকার ও গোলরক্ষক ছাড়া সবাই বক্সের বাইরে, বলের পেছনে থাকে।'],
 a:[['us',[[0,32,16.4]],{ring:1}],['gk',[[0,34,0]]],['us',[[0,22,21]]],['them',[[0,27,22]]],['them',[[0,42,22]]],['us',[[0,47,21]]]],b:[[0,34,11]],m:[['dist',[34,10.6],[34,.4],'11 m',.5],['path',[[13.84,0],[13.84,16.5],[54.16,16.5],[54.16,0]],1.2,1]]},
{z:[34,7,2],c:['The goalkeeper must have at least part of one foot on the goal line, or behind it, when the ball is kicked.','কিকের মুহূর্তে গোলরক্ষকের অন্তত এক পায়ের কিছু অংশ গোললাইনের ওপর বা পেছনে থাকতে হবে।'],
 a:[['us',[[0,30,19],[1.2,31.8,12.6]],{p:[[1.2,'us_back0'],[1.4,'us_kick0'],[2.8,'us_cheer']]}],['gk',[[0,34,0]],{p:[[1.6,'!gk_dive',1]],slide:[1.6,-3]}]],b:[[0,34,11],[1.4,34,11],[2.1,36.6,-2,1.6]],m:[['path',[[28,0],[40,0]],0,.6],['tag',['On the line','লাইনের ওপর'],28,4,'good',.7,1.8],['tag',['Goal','গোল'],38,4,'gold',2.3]]},
{z:[34,7,2],c:['Here the goalkeeper steps off the line too early and then saves it. The kick is taken again.','এখানে গোলরক্ষক আগেই লাইন ছেড়ে এগিয়ে এসে বল ঠেকিয়েছে। কিক আবার নেওয়া হবে।'],
 a:[['us',[[0,30,19],[1.6,31.8,12.6]],{p:[[1.6,'us_back0'],[1.8,'us_kick0'],[2.8,'us_stand0']]}],['gk',[[0,34,0],[.9,34,0],[1.7,34,4]],{p:[[2,'!gk_dive']],slide:[2,-1.6]}],['ref',[[0,45,10]],{p:[[2.8,'ref_whistle',1]]}]],b:[[0,34,11],[1.8,34,11],[2.3,36,4.4,2],[3.1,41,10]],m:[['path',[[28,0],[40,0]],0,.6],['tag',['Too early','আগেই এগিয়েছে'],27,5,'bad',1.7,3],['tag',['Kick again','আবার কিক'],34,3,'bad',3.1]]}],
throwin:[
{z:[8,20,2],c:['When all of the ball goes over the touchline, the team that did not touch it last gets a throw-in.','পুরো বল টাচলাইন পেরোলে, যে দল শেষে ছোঁয়নি তারা থ্রো-ইন পায়।'],
 a:[['them',[[0,12,20]],{p:[[.6,'them_kick90',1],[1.3,'them_stand180']]}],['us',[[0,14,28],[2,14,28],[4.4,1,20]]],['as',[[0,-3,28]],{p:[[2,'as_side']]}]],b:[[0,10.4,19.4],[.7,10.4,19.4],[1.9,-3,16.4]],m:[['tag',['White’s throw','সাদা দলের থ্রো'],9,12,'gold',2.2]]},
{z:[4,20,2.8],c:['Face the pitch. Keep part of both feet on the line or behind it. Throw with both hands from behind and over your head.','মাঠের দিকে মুখ করুন। দুই পায়ের কিছু অংশ দাগে বা দাগের বাইরে রাখুন। দুই হাতে, মাথার পেছন থেকে ওপর দিয়ে ছুড়ুন।'],
 a:[['us',[[0,-.8,20]],{p:[[0,'us_throw90'],[2.4,'us_thrown90'],[3.2,'us_stand0']]}],['them',[[0,9,17]]]],b:[[0,.2,19.4,6.4],[2.4,.2,19.4,6.4],[3.7,16,13,0,2]],m:[['path',[[0,40],[0,0]],0,.5],['tag',['Both hands','দুই হাতে'],5,13.6,'good',.6],['tag',['Feet on or behind the line','পা দাগে বা বাইরে'],5,24.5,'good',1.4]]},
{z:[4,20,2.8],c:['One foot in the air, or only one hand? That is a wrong throw, and the other team takes it instead.','এক পা শূন্যে, বা এক হাতে ছোড়া? সেটি ভুল থ্রো। তখন অন্য দল থ্রো নেয়।'],
 a:[['us',[[0,-.8,20]],{p:[[0,'us_throw90'],[1.4,'us_lift90']]}],['them',[[0,9,17]]],['as',[[0,-3,27]],{p:[[2.2,'as_side']]}]],b:[[0,.2,19.4,6.4],[1.4,.2,19.4,6.4],[2.6,14,14,0,2]],m:[['path',[[0,40],[0,0]],0,.5],['tag',['Foot lifted: wrong','পা উঠেছে: ভুল'],5,13.6,'bad',1.6]]},
{z:[8,20,2],c:['If a team wastes time, the referee counts five seconds with a raised hand. After that the other team gets the throw.','সময় নষ্ট করলে রেফারি হাত তুলে পাঁচ সেকেন্ড গোনেন। এরপর থ্রো চলে যায় অন্য দলের কাছে।'],
 a:[['us',[[0,-.8,20]],{p:[[0,'us_throw90']]}],['ref',[[0,16,18]],{p:[[.4,'ref_card'],[4.6,'ref_side']]}],['them',[[0,10,26]]]],b:[[0,.2,19.4,6.4]],m:[['count',5,.4,4.4,16,11],['tag',['Blue’s throw','নীল দলের থ্রো'],12,9,'bad',4.6]]}],
goalkick:[
{z:[36,10,1.5],c:['An attacker shoots and misses. The ball goes over the goal line, not into the goal. The defending team gets a goal kick.','আক্রমণকারীর শট লক্ষ্যভ্রষ্ট। বল গোলে না ঢুকে গোললাইন পেরোল। রক্ষণকারী দল গোল কিক পায়।'],
 a:[['us',[[0,40,22]],{p:[[.7,'us_kick0'],[1.5,'us_stand0']]}],['gk',[[0,34,1.6]]],['them',[[0,31,14]]]],b:[[0,41.6,21],[.8,41.6,21],[2.2,44.6,-3,2]],m:[['tag',['Goal kick','গোল কিক'],45,6,'plain',2.4]]},
{d:7,z:[34,14,1.35],c:['The ball can be placed anywhere in the small box. The other team waits outside the big box until the ball moves.','ছোট বক্সের যেকোনো জায়গায় বল রাখা যায়। বল না নড়া পর্যন্ত অন্য দল বড় বক্সের বাইরে থাকে।'],
 a:[['gk',[[0,30,1.6]],{p:[[0,'gk_stand'],[2.2,'gk_back90'],[2.5,'gk_kick90'],[3.2,'gk_ready']]}],['us',[[0,24,20]]],['us',[[0,46,20]]],['them',[[0,56,26],[2.4,56,26],[3.9,54,30]],{ring:1}]],b:[[0,32,4],[2.5,32,4],[4,53,29,0,7]],m:[['area',24.84,0,43.16,5.5,'#ffffff80',.2],['path',[[13.84,0],[13.84,16.5],[54.16,16.5],[54.16,0]],.6,1],['tag',['Ball in here','বল এখানে'],38,9,'plain',.5,2.4]]},
{z:[34,8,1.7],c:['If a team wastes time, the referee counts five seconds. After that the other team gets a corner.','সময় নষ্ট করলে রেফারি পাঁচ সেকেন্ড গোনেন। এরপর অন্য দল কর্নার পায়।'],
 a:[['gk',[[0,30,2]],{p:[[0,'gk_stand']]}],['ref',[[0,46,14]],{p:[[.4,'ref_card'],[4.6,'ref_side']]}],['us',[[0,24,20]]]],b:[[0,32,4]],m:[['count',5,.4,4.4,46,7],['tag',['Corner','কর্নার'],40,5,'bad',4.6]]}],
corner:[
{z:[42,10,1.5],c:['A defender is the last to touch the ball before it goes over their own goal line. The attacking team gets a corner.','ডিফেন্ডারের শেষ ছোঁয়ায় বল তার নিজের গোললাইন পেরোল। আক্রমণকারী দল কর্নার পায়।'],
 a:[['us',[[0,54,18]],{p:[[.6,'us_kick45',1],[1.3,'us_stand0']]}],['them',[[0,44,8]],{p:[[1.3,'them_kick180'],[2.2,'them_stand180']]}],['gk',[[0,34,1.4]]]],b:[[0,52.6,17],[.7,52.6,17],[1.5,45.6,8.4],[2.5,53,-3,1]],m:[['tag',['Corner','কর্নার'],50,4,'gold',2.6]]},
{z:[8,8,1.9],c:['The ball goes in the small quarter circle by the flag. The other team stays 9.15 m away until it is kicked.','পতাকার পাশের ছোট কোয়ার্টার বৃত্তে বল বসে। কিক না হওয়া পর্যন্ত অন্য দল ৯.১৫ মিটার দূরে থাকে।'],
 a:[['us',[[0,-1.6,1.4]]],['them',[[0,12.4,5]]]],b:[[0,.7,.9]],m:[['circle',0,0,10.15,.3],['dist',[1,1],[8.6,5.6],'9.15 m',1]]},
{z:[22,9,1.45],c:['The kick comes in and a team-mate heads it into the goal.','বল উড়ে এল, সতীর্থ হেড দিয়ে জালে পাঠাল।'],
 a:[['us',[[0,-1.4,1]],{p:[[.8,'us_kick90'],[1.5,'us_stand0']]}],['us',[[0,24,16],[2.3,31.6,6.4]],{p:[[2.2,'!us_head90'],[3,'us_cheer']]}],['them',[[0,30,9]]],['them',[[0,42,8]]],['gk',[[0,36,1.4]]]],b:[[0,.7,.9],[.9,.7,.9],[2.4,32.6,5.4,5.6,6],[2.9,33.4,-1.8,1]],m:[['tag',['Goal','গোল'],36,8,'gold',3]]},
{z:[22,9,1.45],c:['A corner that curls straight in counts too. And you cannot be offside directly from a corner.','বাঁক খেয়ে কর্নার সরাসরি জালে ঢুকলেও গোল। আর কর্নার থেকে সরাসরি অফসাইড হয় না।'],
 a:[['us',[[0,-1.4,1]],{p:[[.8,'us_kick90'],[1.5,'us_stand0'],[3,'us_cheer']]}],['us',[[0,28,8]]],['them',[[0,31,9]]],['gk',[[0,35,2]],{p:[[2.2,'!gk_dive',1]]}]],b:[[0,.7,.9],[.9,.7,.9],[1.9,20,4.6,6],[2.7,33,-1.6,1.6]],m:[['tag',['Goal','গোল'],36,8,'gold',2.8]]}]};
/* the offside rule is played at night, under the floodlights, like the film on the Home page */
for(const s of FILMS.offside)s.night=1;
const LEN=6;
/* slow motion: a step can say which moment of the play belongs to which second. The way between them has no corners */
function warp(s,w){const k=s.warp;if(!k)return w;const n=k.length-1,d=k.slice(1).map((p,i)=>(p[1]-k[i][1])/(p[0]-k[i][0])),m=k.map((_,i)=>i===0?d[0]:i===n?d[n-1]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
 if(w<=k[0][0])return k[0][1];if(w>=k[n][0])return k[n][1];let i=0;while(w>k[i+1][0])i++;const h=k[i+1][0]-k[i][0],t=(w-k[i][0])/h,a=t*t*(3-2*t);return k[i][1]*(1-a)+k[i+1][1]*a+h*(t*(1-t)**2*m[i]-t*t*(1-t)*m[i+1])}
/* ---------- where someone is at a moment ---------- */
function where(k,u){
 let i=0;while(i<k.length-1&&k[i+1][0]<=u)i++;
 const a=k[i],b=k[i+1],o=k[i-1];if(!b){const d=o?Math.hypot(a[1]-o[1],a[2]-o[2]):0;return{x:a[1],y:a[2],z:a[3]||0,far:d,start:d>.6?a[0]:undefined}}
 const q=clamp((u-a[0])/(b[0]-a[0])),d=Math.hypot(b[1]-a[1],b[2]-a[2]);
 return{x:mix(a[1],b[1],q),y:mix(a[2],b[2],q),z:mix(a[3]||0,b[3]||0,q)+4*(b[4]||0)*q*(1-q),far:d*q,v:d/(b[0]-a[0]),dx:b[1]-a[1],dy:b[2]-a[2],go:d>.6,start:o&&Math.hypot(a[1]-o[1],a[2]-o[2])>.6?a[0]:undefined}}
function person(F,[kit,keys,o={}],u){
 const fade=o.from===undefined?1:clamp((u-o.from)/.35),off=o.to===undefined?1:1-clamp((u-o.to)/.5),a=fade*off;if(a<=0)return;
 const w=where(keys,u);let p=null;for(const q of o.p||[])if(q[0]<=u)p=q;
 let x=w.x,z=0;
 if(o.slide&&u>o.slide[0]){const k=clamp((u-o.slide[0])/.6);x-=o.slide[1]*out(k);z=Math.sin(Math.PI*k)*1.4}
 if(o.hop&&u>o.hop){z=Math.sin(Math.PI*clamp((u-o.hop)/.6))*2.2}
 if(o.ring)F.ring(x,w.y,calm()?undefined:u);
 const name=p?.[1].replace('!','');
 if(w.go&&!p?.[1].startsWith('!')&&kit!=='gk'){
  const m=F.px(x,w.y),n=F.px(x+w.dx*.05,w.y+w.dy*.05),sx=n[0]-m[0],sy=(n[1]-m[1])/.72,h=Math.round(Math.atan2(Math.abs(sx),-sy)*4/Math.PI)*45,i=((Math.floor(w.far/.82)%8)+8)%8;
  if(kit==='ref'||kit==='as')return F.man('ref_run90_'+i,x,w.y,{flip:sx<0,a});
  return F.man(`${kit}_run${h}_${i}`,x,w.y,{flip:sx<0&&h>0&&h<180,a})}
 F.man(name||IDLE[kit],x,w.y,{flip:!!p?.[2],a,z})}
/* ---------- marks ---------- */
function under(F,m,u,w){
 const [k,...a]=m,W=w/360;
 if(k==='area'){const q=clamp((u-a[5])/.5);if(q>0){F.c.globalAlpha=q;F.shape([[a[0],a[1]],[a[2],a[1]],[a[2],a[3]],[a[0],a[3]]],a[4]);F.c.globalAlpha=1}}
 if(k==='zone'){const q=clamp((u-a[1])/.4);if(q>0)F.shape([[0,0],[68,0],[68,a[0]],[0,a[0]]],`rgba(214,24,60,${.28*q})`)}
 if(k==='line')F.line(a[0],out(clamp((u-a[1])/.5)));
 if(k==='path'){const q=clamp((u-a[1])/a[2]);if(q<=0)return;
  const P=a[0],L=P.slice(1).map((p,i)=>Math.hypot(p[0]-P[i][0],p[1]-P[i][1]));let left=L.reduce((s,n)=>s+n,0)*q;const R=[P[0]];
  for(let i=0;i<L.length&&left>0;i++){const s=Math.min(1,left/L[i]);R.push([mix(P[i][0],P[i+1][0],s),mix(P[i][1],P[i+1][1],s)]);left-=L[i]}
  F.stroke(R,GOLD,2.6*W)}
 if(k==='circle'){const q=out(clamp((u-a[3])/.7));if(q>0){const p=[];for(let i=0;i<=56;i++){const t=i/56*2*Math.PI*q;p.push([a[0]+a[2]*Math.cos(t),a[1]+a[2]*Math.sin(t)])}if(q===1)F.shape(p,'#ffffff2e');F.stroke(p,GOLD,2*W,[5*W,5*W])}}
 if(k==='dist'){const q=out(clamp((u-a[3])/.6)),[p,r]=a;if(q>0){const e=[0,1,2].map(i=>mix(p[i]||0,r[i]||0,q));F.stroke([p,e],'#2b0811aa',4.4*W);F.stroke([p,e],'#fff',2.2*W)}}
 if(k==='screen'){const [x,y]=F.px(a[0],a[1]),s=F.unit(a[0],a[1]);const c=F.c;c.fillStyle='#1a0509';c.fillRect(x-s*.3,y-s*4,s*.6,s*4);c.beginPath();c.roundRect(x-s*3,y-s*8,s*6,s*4.4,s*.5);c.fill();c.fillStyle='#2f9c55';c.fillRect(x-s*2.6,y-s*7.6,s*5.2,s*3.6);c.fillStyle='#fff';c.beginPath();c.moveTo(x-s*.6,y-s*6.8);c.lineTo(x+s*.9,y-s*5.8);c.lineTo(x-s*.6,y-s*4.8);c.fill()}}
/* labels are drawn at screen size, so the zoom does not change them */
function label(c,w,h,text,x,y,look,k){
 if(k<=0)return;const [bg,ink]=LOOK[look]||LOOK.plain,s=clamp(w/26,13,19);c.save();c.font=`700 ${s}px "Anek Bangla",sans-serif`;
 const b=c.measureText(text).width+s*1.4,t=s*1.9,p=1+2.7*(k-1)**3+1.7*(k-1)**2;
 c.translate(clamp(x,b/2+6,w-b/2-6),clamp(y,t/2+8,h-t/2-8));c.scale(p,p);c.beginPath();c.roundRect(-b/2,-t/2,b,t,t/2.6);c.shadowColor='#0009';c.shadowBlur=12;c.shadowOffsetY=3;c.fillStyle=bg;c.fill();c.shadowColor='transparent';c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,s*.08);c.restore()}
function dial(c,x,y,r,k,text,color=GOLD){
 c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#1c040be6';c.fill();c.beginPath();c.arc(x,y,r*.82,0,7);c.strokeStyle='#ffffff2e';c.lineWidth=r*.16;c.stroke();
 if(k>0){c.beginPath();c.arc(x,y,r*.82,-Math.PI/2,-Math.PI/2+2*Math.PI*k);c.strokeStyle=color;c.lineCap='round';c.stroke()}
 c.fillStyle='#fff';c.font=`800 ${r*.72}px "Anek Bangla",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y+r*.05)}
function over(c,w,h,P,m,u){
 const [k,...a]=m;
 if(k==='tag'&&u>=a[4]&&!(a[5]<u)){const [x,y]=P(a[1],a[2]);label(c,w,h,T(a[0]),x,y,a[3],clamp((u-a[4])/.3))}
 if(k==='dist'&&u>a[3]+.3){const p=P(...a[0]),r=P(...a[1]);label(c,w,h,N(a[2]).replace(/ m$/,T([' m',' মি.'])),(p[0]+r[0])/2,(p[1]+r[1])/2,'plain',clamp((u-a[3]-.3)/.3))}
 if(k==='count'){const [from,t0,t1,X,Y]=a;if(u<t0)return;const q=clamp((u-t0)/(t1-t0)),[x,y]=P(X,Y),n=Math.min(from,Math.floor(q*from)+1);dial(c,clamp(x,40,w-40),clamp(y,40,h-40),clamp(w/13,26,44),q,N(n),q>=1?RED:GOLD)}
 if(k==='clock'){const [X,Y,t0,t1]=a;if(u<t0)return;const q=clamp((u-t0)/(t1-t0)),[x,y]=P(X,Y);dial(c,clamp(x,40,w-40),clamp(y,40,h-40),clamp(w/13,26,44),q,N(q>=1?'1:00':'0:'+String(Math.floor(q*60)).padStart(2,'0')))}
 if(k==='puff'){const q=(u-a[2])/.5;if(q<=0||q>=1)return;const [x,y]=P(a[0],a[1],a[3]||1);c.save();c.globalAlpha=1-q;c.strokeStyle='#fff';c.lineWidth=3;for(let i=0;i<9;i++){const t=i*.698,r=w*.02+q*w*.055;c.beginPath();c.moveTo(x+Math.cos(t)*r*.55,y+Math.sin(t)*r*.55);c.lineTo(x+Math.cos(t)*r,y+Math.sin(t)*r);c.stroke()}c.restore()}
 if(k==='coin'&&u>a[2]){const q=clamp((u-a[2])/1.8),[x,y]=P(a[0],a[1],3+16*q*(1-q)),r=w*.024,s=Math.abs(Math.cos(q*22));c.beginPath();c.ellipse(x,y,r,Math.max(2,r*(q===1?.62:s)),0,0,7);c.fillStyle=GOLD;c.fill();c.strokeStyle='#7d6a70';c.lineWidth=2;c.stroke()}}
/* ---------- whole teams ---------- */
const TEAM=[[34,103],[12,88],[26,91],[42,91],[56,88],[14,72],[28,75],[40,75],[54,72],[27,58],[41,58]];
const squad=(kind,u)=>kind==='play'||kind==='leave'?plain('ready',9).map((p,i)=>{
 if(kind==='play'){if(p.kit==='gk')return{...p,a:1};const w=.55+i%5*.07,x=p.x+Math.sin(u*w+i*1.7)*3.4,y=p.y+Math.cos(u*w*.9+i*2.3)*4;return{...p,a:1,x,y,go:[Math.cos(u*w+i*1.7)*3.4,-Math.sin(u*w*.9+i*2.3)*3.6]}}
 const dx=-3-p.x,dy=52.5-p.y,d=Math.hypot(dx,dy),q=Math.min(1,u*(6+i%4)/d);return{...p,x:p.x+dx*q,y:p.y+dy*q,a:q<1?1:0,go:[dx,dy]}}):plain(kind,u);
const plain=(kind,u)=>TEAM.flatMap(([x,y],i)=>{
 const a=clamp((u-.1-i*.14)/.3),v=68-x;let w=105-y,g=kind==='teams'?a:1;if(kind==='six'&&i>5)g=1-clamp((u-.6-(i-6)*.5)/.4);
 if(kind==='ready'){if(i===9)[x,y]=[35.8,53.6];if(Math.abs(v-34)<9)w=Math.min(w,42.6)}
 return[{kit:i?'us':'gk',x,y,a:g},{kit:i?'them':'gk',x:v,y:Math.min(w,50),a:kind==='teams'?a:1,far:1}]});
const teams=(F,u,kind)=>squad(kind,u).forEach((p,i)=>{if(p.a>0)F.man(p.kit==='gk'?p.far?'gk_ready':'gk_stand':IDLE[p.kit],p.x,p.y,{a:p.a,flip:!!(i>>1&1)})});
/* ---------- drawings without the pitch ---------- */
function room(c,w,h){const g=c.createRadialGradient(w/2,h*.4,0,w/2,h*.4,w*.75);g.addColorStop(0,'#a01c42');g.addColorStop(1,'#3b0615');c.fillStyle=g;c.fillRect(0,0,w,h)}
const put=(c,i,x,y,hgt)=>{if(ready(i)){const b=hgt*i.naturalWidth/i.naturalHeight;c.drawImage(i,x-b/2,y-hgt/2,b,hgt)}};
const big=(c,s,x,y,size,color='#fff',al='center')=>{c.fillStyle=color;c.font=`800 ${size}px "Anek Bangla",sans-serif`;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y)};
function callout(c,w,h,text,from,to,k){
 if(k<=0)return;const q=out(clamp(k*2));c.strokeStyle=GOLD;c.lineWidth=2.4;c.beginPath();c.moveTo(...from);c.lineTo(mix(from[0],to[0],q),mix(from[1],to[1],q));c.stroke();c.beginPath();c.arc(...from,5.5,0,7);c.fillStyle=GOLD;c.fill();c.strokeStyle=INK;c.lineWidth=2;c.stroke();label(c,w,h,text,...to,'plain',clamp(k*2-1))}
const cross=(c,x,y,r,ok,k)=>{if(k<=0)return;const p=1+2.7*(k-1)**3+1.7*(k-1)**2;c.save();c.translate(x,y);c.scale(p,p);c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=ok?GOOD:RED;c.fill();c.strokeStyle='#fff';c.lineWidth=r*.24;c.lineCap='round';c.lineJoin='round';c.beginPath();if(ok){c.moveTo(-r*.42,0);c.lineTo(-r*.1,r*.36);c.lineTo(r*.46,-r*.34)}else{c.moveTo(-r*.36,-r*.36);c.lineTo(r*.36,r*.36);c.moveTo(r*.36,-r*.36);c.lineTo(-r*.36,r*.36)}c.stroke();c.restore()};
function kit(c,w,h,u,n){
 room(c,w,h);const H=h*(n===2?2.1:n===3?1.6:.96),X=w/2,Y=n===2?h*-.24:n===3?h*.88:h/2,worn=n===3&&u<3;
 const i=get(worn?'big-chain':'big-kit');put(c,i,X,Y,H);
 const at=(x,y)=>[X+(x-.5)*H*720/980,Y+(y-.5)*H];
 if(n===1)[[['Shirt with sleeves','হাতাওয়ালা জার্সি'],.31,.33,.8,.16],[['Shorts','শর্টস'],.58,.6,.2,.5],[['Socks','মোজা'],.38,.79,.82,.66],[['Shinguards inside','ভেতরে শিনগার্ড'],.625,.81,.19,.79],[['Boots or shoes','বুট বা জুতা'],.38,.94,.8,.9]].forEach((q,j)=>callout(c,w,h,T(q[0]),at(q[1],q[2]),[w*(q[3]>.5?.17:.83),h*q[4]],(u-.4-j*.9)/.9));
 if(n===2){const k=clamp((u-.8)/.6);for(const x of[.383,.622]){const p=at(x,.8),rw=H*.026,rh=H*.046;c.save();c.globalAlpha=k*(.55+.25*Math.sin(u*4));c.beginPath();c.roundRect(p[0]-rw,p[1]-rh,rw*2,rh*2,rw*.8);c.fillStyle='#fff';c.fill();c.globalAlpha=k;c.strokeStyle=INK;c.lineWidth=2.4;c.setLineDash([6,5]);c.stroke();c.restore()}
  label(c,w,h,T(['Shinguard under the sock','মোজার নিচে শিনগার্ড']),w/2,h*.12,'gold',clamp((u-1.2)/.3))}
 if(n===3){const p=at(.5,.3);if(worn){cross(c,p[0]+w*.2,p[1],w*.045,0,clamp((u-.8)/.3));label(c,w,h,T(['Dangerous','বিপজ্জনক']),w/2,h*.1,'bad',clamp((u-1)/.3))}else{cross(c,p[0]+w*.2,p[1],w*.045,1,clamp((u-3.2)/.3));label(c,w,h,T(['Taken off: ready to play','খুলে ফেলেছে: খেলতে পারবে']),w/2,h*.1,'good',clamp((u-3.3)/.3))}}}
function clockface(c,w,h,from,to,q,text){
 const x=w/2,y=h*.47,r=h*.35;c.beginPath();c.arc(x,y,r*1.12,0,7);c.fillStyle='#1c040b';c.fill();c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#fff8f2';c.fill();
 const a=m=>-Math.PI/2+m/45*2*Math.PI;c.beginPath();c.moveTo(x,y);c.arc(x,y,r*.94,a(from),a(from+(to-from)*q));c.closePath();c.fillStyle='#c81e4c33';c.fill();
 for(let i=0;i<45;i++){const t=a(i),b=i%5===0;c.beginPath();c.moveTo(x+Math.cos(t)*r*(b?.84:.9),y+Math.sin(t)*r*(b?.84:.9));c.lineTo(x+Math.cos(t)*r*.95,y+Math.sin(t)*r*.95);c.strokeStyle=INK;c.lineWidth=b?3:1.2;c.stroke()}
 const t=a(from+(to-from)*q);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(t)*r*.74,y+Math.sin(t)*r*.74);c.strokeStyle='#c81e4c';c.lineWidth=r*.05;c.lineCap='round';c.stroke();c.beginPath();c.arc(x,y,r*.07,0,7);c.fillStyle='#c81e4c';c.fill();
 big(c,text,x,y+r*.42,r*.3,INK)}
const DRAW={
ballsize(c,w,h,u){room(c,w,h);const r=h*.34,x=w/2,y=h*.46;c.save();c.translate(x,y);c.rotate(u*.5);put(c,get('ballp'),0,0,r*2.5);c.restore();
 const k=ease(clamp((u-.5)/1.6)),R=r*1.03;c.lineCap='butt';c.beginPath();c.ellipse(x,y,R,R*.3,0,Math.PI,Math.PI-Math.PI*k,true);c.strokeStyle=GOLD;c.lineWidth=r*.17;c.stroke();
 for(let i=1;i<24;i++){const t=Math.PI-Math.PI*i/24;if(i/24>k)break;const p=x+Math.cos(t)*R,q=y+Math.sin(t)*R*.3;c.beginPath();c.moveTo(p,q-r*.08);c.lineTo(p,q-(i%4?r*.02:-r*.04));c.strokeStyle=INK;c.lineWidth=2;c.stroke()}
 label(c,w,h,N(T(['68 to 70 cm around','চারপাশে ৬৮–৭০ সেমি'])),x,h*.9,'gold',clamp((u-1.9)/.3))},
ballweight(c,w,h,u){room(c,w,h);const x=w/2,k=clamp(u/.7),drop=(1-k*k)*-h*.6,dip=k===1?Math.sin((u-.7)*9)*Math.exp(-(u-.7)*3)*h*.02:0,y=h*.62+dip;
 put(c,get('ballp'),x,y-h*.235+drop,h*.5);c.beginPath();c.roundRect(x-h*.36,y,h*.72,h*.055,h*.02);c.fillStyle='#fff5ef';c.fill();c.beginPath();c.roundRect(x-h*.27,y+h*.055,h*.54,h*.2,h*.04);c.fillStyle='#24060f';c.fill();
 const g=Math.round(430*out(clamp((u-.7)/1.1)));big(c,N(g)+T([' g',' গ্রাম']),x,y+h*.16,h*.12,GOLD);label(c,w,h,T(['410 to 450 g is right','৪১০–৪৫০ গ্রাম ঠিক']),x,h*.94,'good',clamp((u-2)/.3))},
kit1:(c,w,h,u)=>kit(c,w,h,u,1),kit2:(c,w,h,u)=>kit(c,w,h,u,2),kit3:(c,w,h,u)=>kit(c,w,h,u,3),
half1(c,w,h,u){room(c,w,h);const q=ease(clamp((u-.4)/3.4));clockface(c,w,h,0,45,q,N(Math.round(45*q)));label(c,w,h,T(['First half','প্রথমার্ধ']),w/2,h*.93,'gold',clamp(u/.3))},
rest(c,w,h,u){room(c,w,h);const q=ease(clamp((u-.4)/2.6));clockface(c,w,h,0,15,q,N(Math.round(15*q)));label(c,w,h,T(['Half-time break','বিরতি']),w/2,h*.93,'plain',clamp(u/.3))},
half2(c,w,h,u){room(c,w,h);const q=ease(clamp((u-.3)/4.4));clockface(c,w,h,0,45,q,N(45+Math.round(45*q)));
 [[['Injury','চোট'],.15,.22],[['Substitution','বদলি'],.85,.3],[['VAR check','VAR যাচাই'],.14,.62],[['Goal party','গোল উদ্‌যাপন'],.86,.68]].forEach((e,i)=>label(c,w,h,T(e[0])+N(['  +2','  +1','  +1','  +1'][i]),w*e[1],h*e[2],'bad',clamp((u-1-i*.9)/.3)))},
tv(c,w,h,u,F0){room(c,w,h);const W=w*.8,H=W/1.62,x=(w-W)/2,y=h*.08;c.fillStyle='#14030a';c.beginPath();c.roundRect(x-w*.02,y-w*.02,W+w*.04,H+w*.04,w*.03);c.fill();c.fillRect(w/2-w*.03,y+H,w*.06,h*.1);c.fillRect(w/2-w*.14,y+H+h*.085,w*.28,h*.025);
 c.save();c.beginPath();c.roundRect(x,y,W,H,w*.015);c.clip();c.translate(x,y);
 const back=(u%2.6)/2.6,uu=u<4.2?.2+back*1.3:1.1;pitch(c,W,H,{z:[34,13,1.75],a:[['gk',[[0,34,1.4]]],['them',[[0,27,16]]],['them',[[0,46,17]]],['us',[[0,33,14],[1.6,34,9]],{ring:1}],['us',[[0,22,30]],{p:[[.5,'us_kick45']]}]],b:[[0,23.6,29],[.6,23.6,29],[1.6,34.6,7.6,0,3]],m:u>4.2?[['zone',14.7,0],['line',14.7,0]]:[]},uu,null);c.restore();
 label(c,w,h,T(['Replay','রিপ্লে']),x+w*.09,y+h*.07,'bad',1);if(u>4.4)label(c,w,h,T(['Past the line','লাইন পেরিয়ে']),w*.62,h*.3,'gold',clamp((u-4.4)/.3))},
shootout(c,w,h,u){
 pitch(c,w,h,{z:[34,6,1.9],a:[['us',[[0,31.8,12.6]],{p:[[0,'us_back0'],[.5,'us_kick0']]}],['gk',[[0,34,0]],{p:[[.6,'!gk_dive',Math.floor(u/1.2)%2]],slide:[.6,Math.floor(u/1.2)%2?-2.6:2.6]}]],b:[[0,34,11],[.5,34,11],[.95,Math.floor(u/1.2)%2?31.6:36.4,-1.8,1.4]]},u%1.2,null);
 const A=[1,1,0,1,1],B=[1,0,1,1,0],n=Math.floor(u/.62),s=clamp(w/17,20,38),x=w/2-s*2.7;c.fillStyle='#1c040be8';c.beginPath();c.roundRect(w/2-s*5,h-s*4.1,s*10,s*3.7,s*.5);c.fill();
 [[A,'#ffffff',T(['White','সাদা'])],[B,'#7f9dff',T(['Blue','নীল'])]].forEach(([r,col,name],j)=>{const y=h-s*(j?1.25:2.95);big(c,name,x-s*.4,y,s*.62,col,'right');let g=0;r.forEach((v,i)=>{const on=i*2+j<n;if(on)g+=v;c.beginPath();c.arc(x+s*.6+i*s*1.05,y,s*.38,0,7);c.fillStyle=on?v?GOOD:RED:'#ffffff2e';c.fill()});big(c,N(g),w/2+s*4.15,y,s*.95)})}};
/* ---------- the pitch with its camera ---------- */
const AR=1.42;
function pitch(c,w,h,s,u,prev){
 const v=s.v||'scene',img=get('pitch-'+v),ar=Art.VIEW[v].ar,H0=w/ar,cover=Math.max(1,h/H0),W=w*cover,H=H0*cover;
 const cam=q=>{const [x,y,k]=q||[0,0,1];if(!q)return[W/2,H/2,1];const p=Art.at(v,x,y);return[p[0]*W,p[1]*H,k]};
 let a=cam(s.z);if(prev&&(prev.v||'scene')===v&&!prev.o&&!calm()){const b=cam(prev.z),q=ease(clamp(u/.9));a=[mix(b[0],a[0],q),mix(b[1],a[1],q),mix(b[2],a[2],q)]}
 const k=a[2],ox=clamp(w/2-a[0]*k,w-W*k,0),oy=clamp(h/2-a[1]*k,h-H*k,0);
 c.save();c.translate(ox,oy);c.scale(k,k);
 if(ready(img))c.drawImage(img,0,0,W,H);else{c.fillStyle='#15713a';c.fillRect(0,0,W,H)}
 /* the flat drawing gets darker at night: a little on the pitch, a lot in the stands */
 if(s.night){c.save();c.globalCompositeOperation='multiply';c.fillStyle='#8d9a9c';c.fillRect(0,0,W,H);if(v!=='wide'){const g=c.createLinearGradient(0,0,0,H*.15);g.addColorStop(0,'#3b3f5c');g.addColorStop(.7,'#4a4c66');g.addColorStop(1,'#fff');c.fillStyle=g;c.fillRect(0,0,W,H*.15)}c.restore()}
 const F=Art.frame(c,v,W,H);
 for(const m of s.m||[])under(F,m,u,W/k**.6);
 if(s.o2)teams(F,u,s.o2);
 const at=warp(s,u);for(const p of s.a||[])person(F,p,at);
 if(s.b){const b=where(s.b,at);F.ball(b.x,b.y,b.z,b.far,b.dx||0,b.dy||-1)}
 F.end();c.restore();
 const P=(x,y,z)=>{const p=F.px(x,y,z);return[p[0]*k+ox,p[1]*k+oy]};
 for(const m of s.m||[])over(c,w,h,P,m,u)}
/* ---------- a short play (see art.js) told as one step of a film, so that the cameras work there too ----------
   o: {line: the offside line or null, tag: [text, look], c: the words} */
function fromPlay(s,o={}){
 const T0=1.3,p=Art.plan(s),end=p.end,first=s.path[0],long=!p.by&&first[1]>40,thrown=first[0]<1.5&&first[1]>4,far=long||first[1]>45;let b=[[0,...first,thrown?6.4:0],[T0-.02,...first,thrown?6.4:0]],at=T0;
 /* a goal kick really starts at the far end of the pitch */
 if(long){b=[[0,29,99.5],[T0,29,99.5]];at+=2.6;b.push([at,...end,0,9])}else for(const l of p.legs){at+=l.t*1.25;b.push([at,...l.b,l.b[1]<=1.6?1.2:0,l.h*1.1])}
 const kick=(k,x,y)=>[k,[[0,x,y]],{p:[[0,k+'_stand'+(k==='us'?0:180)],[T0-.1,k+'_kick'+(k==='us'?0:180)],[T0+.8,k+'_stand'+(k==='us'?0:180)]]}],
 us=s.us.map(([x,y],i)=>{
  if(p.by?.[0]==='us'&&p.by[1]===i)return thrown?['us',[[0,-.6,first[1]+.6]],{p:[[0,'us_throw90'],[T0,'us_thrown90'],[T0+.7,'us_stand0']]}]:kick('us',x,y);
  if(i!==(s.run??0)||p.shot||o.leave)return['us',[[0,x,y]],i?{}:{ring:1}];
  const d=Math.hypot(end[0]-x,end[1]-y),go=Math.max(T0,at-d/6.5);return['us',[[0,x,y],[go,x,y],[Math.max(at,go+d/7),end[0]-.5,end[1]+.6]],i?{}:{ring:1}]}),
 them=s.them.map(([x,y],i)=>i?p.by?.[0]==='them'&&p.by[1]===i?kick('them',x,y):['them',[[0,x,y],[T0+.2,x,y],[at+.4,x,Math.max(y-2.6,Math.min(y,1))]]]:['gk',[[0,x,y]]]);
 if(long)us.push(kick('us',29,100.2));
 /* slow: the play nearly stands still at the moment of the pass */
 const D=at+2.6,W=1.3,slow=o.slow&&!far?{wall:D+W,warp:[[0,.2],[1.25,1.22],[1.25+W+.2,1.42],[D+W,D]]}:{},late=slow.wall?W:0;
 const m=[];if(o.line!=null)m.push(['zone',o.line,T0+late*.45],['line',o.line,T0-.1+late*.1]);if(o.tag)m.push(['tag',o.tag[0],...end,o.tag[1],at+.25+late]);
 return{short:1,night:1,d:D,...slow,v:far?'wide':undefined,z:far?undefined:[34,18,1.2],focus:far?end:undefined,c:o.c||s.t,a:[...us,...them],b,m}}
/* ---------- the player ---------- */
/* The flat film starts at once. When the 3D stadium is ready it takes over, and the camera buttons wake up. */
/* There is one 3D stadium. The film that is on the screen has it, the others stay flat until they are looked at.
   key is a rule, or a list of steps. few: only the first three cameras */
const kept={all:'tv',few:'top',tactic:'tv',cine:'film',near:'film'};
function open(root,key,t,num){
 T=t;N=num;const S=typeof key==='string'?FILMS[key]:key,mode=root.dataset.kept||(typeof key==='string'?'all':'few'),cv=root.querySelector('.note'),steps=[...root.querySelectorAll('[data-step]')],btn=root.querySelector('.again'),eyes=[...root.querySelectorAll('[data-angle]')];
 let i=0,u=0,last=0,going=!calm(),from=null,sim=null;const len=s=>s.wall||s.d||LEN,deep=()=>!!sim&&!sim.lost&&sim.owner===root&&(!S[i].o||!!S[i].m);let seen=0;
 const show=()=>{steps.forEach((b,j)=>b.setAttribute('aria-current',j===i?'step':'false'));btn.dataset.on=going?'1':'';btn.setAttribute('aria-label',going?t(['Pause','থামান']):t(['Play','চালান']));
  root.querySelector('.cap').innerHTML=S.map((s,j)=>`<span${j===i?'':' class="off"'}>${T(s.c)}</span>`).join('');
  root.classList.toggle('flat',!deep());eyes.forEach(b=>{b.disabled=!sim||sim.lost;b.setAttribute('aria-pressed',!!sim&&kept[mode]===b.dataset.angle)})};
 const st=Art.stage(cv,'scene',(F,now)=>{
  const dt=clamp(now-last,0,.06);last=now;if(going)u+=dt;
  if(u>=len(S[i])){if(i<S.length-1){from=S[i];i++;u=0;show()}else{u=len(S[i])-.001;going=false;show()}}
  const s=S[i],q=calm()&&!going?len(s)-.6:u;
  if(sim&&!deep()){cv.width=cv.width;const d=cv.width/F.w;F.c.setTransform(d,0,0,d,0,0)}
  if(deep())sim.frame(cv,s,warp(s,q),dt,F.w,F.h,T,N,q);else if(s.o)DRAW[s.o](F.c,F.w,F.h,q);else pitch(F.c,F.w,F.h,s,q,from);
  steps[i]?.style.setProperty('--k',calm()?1:u/len(s));if(settle>0)settle--;return going||settle>0},true);
 let settle=0;const poke=()=>{settle=calm()?1:70;st.kick()};
 const go=(j,run)=>{from=null;i=j;u=0;going=run;show();poke()};
 steps.forEach((b,j)=>b.onclick=()=>go(j,!calm()));
 const flip=()=>{if(!going&&i===S.length-1&&u>=len(S[i])-.01)return go(0,true);going=!going;show();poke()};
 btn.onclick=flip;
 const claim=angle=>{if(!sim||sim.lost)return;if(angle)kept[mode]=angle;if(sim.owner!==root){const was=sim.owner;sim.owner=root;sim.onlost=lost;sim.jump();cv.before(sim.cv);was?._film?.rest()}if(sim.angle!==kept[mode]||angle)sim.angle=kept[mode];show();poke()};
 eyes.forEach(b=>b.onclick=()=>{claim(b.dataset.angle);
  /* on phones the cameras are one row: keep the chosen one, and a bit of the next, in view */
  const r=b.parentNode;if(r.scrollWidth>r.clientWidth)r.scrollTo({left:b.offsetLeft-r.offsetLeft-(r.clientWidth-b.offsetWidth)/2,behavior:calm()?'auto':'smooth'})});
 /* a tap pauses, a drag looks around */
 let hold=null;cv.onpointerdown=e=>{claim();hold=[e.clientX,e.clientY,0];cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(!hold)return;const dx=e.clientX-hold[0],dy=e.clientY-hold[1];hold[2]+=Math.abs(dx)+Math.abs(dy);hold[0]=e.clientX;hold[1]=e.clientY;if(deep()&&hold[2]>6){const r=cv.clientWidth;sim.look.yaw-=dx/r*2.4;sim.look.pitch+=dy/r*1.6;poke()}};
 cv.onpointerup=()=>{if(hold&&hold[2]<=6)flip();hold=null};cv.onpointercancel=()=>hold=null;
 /* if the phone takes the 3D picture away, the flat film goes on and the stadium is built again, at most three times */
 let tries=0;const enter=()=>{tries++;Sim.get().then(x=>{if(!cv.isConnected)return;sim=x;if(seen>=.5||!sim.owner?.isConnected)claim();show()}).catch(e=>console.warn('No 3D picture:',e.message))};
 const lost=()=>{if(!cv.isConnected)return;show();poke();if(tries>3)return;const back=()=>{if(document.visibilityState!=='visible')return;document.removeEventListener('visibilitychange',back);setTimeout(()=>cv.isConnected&&enter(),700)};document.addEventListener('visibilitychange',back);back()};
 if(Sim.able())enter();
 /* the film waits while it is off the screen */
 if(typeof IntersectionObserver!=='undefined'){const io=new IntersectionObserver(([e])=>{if(!cv.isConnected)return io.disconnect();seen=e.intersectionRatio;st.on=seen>=.2;if(seen>=.55&&sim?.owner!==root){if(sim?.lost&&tries<4)enter();else claim()}if(st.on)st.kick()},{threshold:[.2,.55]});io.observe(cv)}
 show();return root._film={go,get sim(){return sim},rest(){show();poke()},
  /* another play in the same film */
  set(steps){S.splice(0,S.length,...steps);go(0,!calm())},
  still(j,at,a){from=null;i=j;u=at;going=false;if(sim){claim(a);sim.jump()}show();settle=2;st.kick()}}}
/* one moment of one step, for still pictures */
const still=(c,w,h,key,i,u)=>{const s=FILMS[key][i];s.o?DRAW[s.o](c,w,h,u):pitch(c,w,h,s,u,null)};
/* the ten kicks of a shoot-out: a white ball for a goal, a cross for a miss */
function pips(c,w,h,[ta,tb],u,N){const r=clamp(w/44,8,13),x0=w/2-r*2.7*2,y=r*2.2,A=[1,0,1,1,u>ta?1:-1],B=[1,1,0,1,u>tb?0:-1];
 c.save();c.fillStyle='#17040ae0';c.beginPath();c.roundRect(x0-r*5.4,y-r*1.6,r*21.4,r*6.2,r);c.fill();
 [A,B].forEach((t,j)=>{const yy=y+j*r*2.9;c.beginPath();c.arc(x0-r*3.2,yy,r*.95,0,7);c.fillStyle=j?'#2a55e0':'#ffffff';c.fill();
  t.forEach((v,i)=>{const x=x0+i*r*2.7;c.beginPath();c.arc(x,yy,r*.95,0,7);if(v===1){c.fillStyle='#22a45d';c.fill()}else{c.strokeStyle=v?'#ffffff70':'#e0241c';c.lineWidth=2;if(v===0){c.fillStyle='#e0241c';c.fill();c.strokeStyle='#fff';c.beginPath();c.moveTo(x-r*.4,yy-r*.4);c.lineTo(x+r*.4,yy+r*.4);c.moveTo(x+r*.4,yy-r*.4);c.lineTo(x-r*.4,yy+r*.4)}c.stroke()}});
  c.fillStyle='#fff';c.font=`800 ${r*1.7}px "Anek Bangla",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(N(t.filter(v=>v===1).length),x0+r*14,yy+1)});c.restore()}
return{FILMS,open,fromPlay,still,where,label,dial,squad,pips}})();
