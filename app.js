/* Supabase connection. The publishable key is meant to be public; never put a secret or service_role key here. */
const SUPABASE_URL='https://cvzcacoartarjfhvyhwq.supabase.co',SUPABASE_KEY='sb_publishable_PIwKbobA1fiNTC5FVUNGkg_5-t2Y58F';
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let L=/^bn/i.test(navigator.language)?1:0;try{const l=localStorage.getItem('rules-lang');if(l)L=l==='bn'?1:0}catch{}
const t=p=>p[L];
const num=n=>L?String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]):String(n);
const IF='https://www.theifab.com/laws/latest/';
/* ---------- content: checked against the 2026/27 Laws.
   Supabase holds the live copy. This one shows first, and stays if the database cannot be reached. ---------- */
let {LAW,GROUPS,Q,NEW,IN,OUT,QUIZ,DET}={
"LAW":{
"field":{"n":1,"u":"the-field-of-play","t":["The pitch","মাঠ"],"k":"field goal size line area ground গোলপোস্ট দাগ","f":[["The pitch is a rectangle, 90 to 120 m long and 45 to 90 m wide. International matches use a narrower range.","মাঠ আয়তাকার। দৈর্ঘ্য ৯০ থেকে ১২০ মিটার, প্রস্থ ৪৫ থেকে ৯০ মিটার। আন্তর্জাতিক ম্যাচে মাপের সীমা আরও নির্দিষ্ট।"],["The goal is 7.32 m wide and 2.44 m high.","গোলপোস্ট ৭.৩২ মিটার চওড়া ও ২.৪৪ মিটার উঁচু।"],["A line is part of the area it marks, so a foul on the penalty area line counts as inside.","দাগ তার ঘেরা জায়গারই অংশ। তাই পেনাল্টি এরিয়ার দাগের ওপর ফাউল মানে ভেতরেই ফাউল।"]]},
"ball":{"n":2,"u":"the-ball","t":["The ball","বল"],"k":"size weight pressure burst ওজন","f":[["It must be round, 68 to 70 cm around, and weigh 410 to 450 g at the start of the match.","বল গোল হতে হবে, পরিধি ৬৮ থেকে ৭০ সেন্টিমিটার, আর ম্যাচের শুরুতে ওজন ৪১০ থেকে ৪৫০ গ্রাম।"],["If the ball bursts during play, the referee stops the game and drops a ball to start again.","খেলা চলার সময় বল ফেটে গেলে রেফারি খেলা থামিয়ে ড্রপ বল দিয়ে আবার শুরু করেন।"]]},
"players":{"n":3,"u":"the-players","t":["Players and substitutes","খেলোয়াড় ও বদলি"],"k":"team eleven sub change goalkeeper দল বদল","f":[["Each team has at most 11 players, and one must be the goalkeeper. A match cannot start or continue if a team has fewer than seven.","প্রতি দলে সর্বোচ্চ ১১ জন, তাদের একজন গোলরক্ষক। কোনো দলে সাতজনের কম হলে ম্যাচ শুরু করা বা চালানো যায় না।"],["Official competitions may allow up to five substitutes.","অফিসিয়াল প্রতিযোগিতায় সর্বোচ্চ পাঁচজন বদলি নামানোর অনুমতি থাকতে পারে।"],["A player being replaced has 10 seconds to leave. If they are late, the substitute must wait at least one minute, then until the next stoppage.","যাকে তুলে নেওয়া হচ্ছে তাকে ১০ সেকেন্ডের মধ্যে মাঠ ছাড়তে হবে। দেরি হলে বদলি খেলোয়াড়কে অন্তত এক মিনিট, তারপর খেলা থামা পর্যন্ত অপেক্ষা করতে হয়।"]]},
"kit":{"n":4,"u":"the-players-equipment","t":["Kit","পোশাক ও সরঞ্জাম"],"k":"shirt boots shinguard jersey জার্সি বুট","f":[["Every player needs a shirt with sleeves, shorts, socks, shinguards and footwear.","প্রত্যেক খেলোয়াড়ের হাতাওয়ালা জার্সি, শর্টস, মোজা, শিনগার্ড ও জুতা লাগবে।"],["Nothing a player wears may be dangerous. Taping over a dangerous item does not make it allowed.","বিপজ্জনক কিছু পরা যাবে না। টেপ দিয়ে ঢাকলেও বিপজ্জনক জিনিস বৈধ হয় না।"]]},
"referee":{"n":5,"u":"the-referee","t":["The referee","রেফারি"],"k":"decision advantage whistle injury সিদ্ধান্ত অ্যাডভান্টেজ","f":[["The referee's decisions on what happened in play are final.","খেলার ঘটনা নিয়ে রেফারির সিদ্ধান্তই চূড়ান্ত।"],["After a foul, the referee can let play go on if that helps the team that was fouled. This is called advantage.","ফাউলের পরেও খেলা চললে যদি ফাউলের শিকার দলের লাভ হয়, রেফারি খেলা চালিয়ে যেতে দিতে পারেন। একে বলে অ্যাডভান্টেজ।"],["A player whose injury stops play usually has to leave, and can return one minute after the restart. There are exceptions, such as an injured goalkeeper.","যার চোটে খেলা থামে তাকে সাধারণত মাঠ ছাড়তে হয়, খেলা আবার শুরুর এক মিনিট পর সে ফিরতে পারে। ব্যতিক্রমও আছে, যেমন আহত গোলরক্ষক।"]]},
"officials":{"n":6,"u":"the-other-match-officials","t":["Assistant referees","সহকারী রেফারি"],"k":"linesman flag fourth official লাইন্সম্যান পতাকা","f":[["Two assistants with flags signal when the ball is out, who gets the restart, and offside.","পতাকা হাতে দুজন সহকারী জানান বল কখন বাইরে গেছে, কোন দল বল পাবে এবং অফসাইড হয়েছে কি না।"],["The fourth official manages substitutions and shows the minimum added time.","চতুর্থ অফিসিয়াল বদলি সামলান এবং ন্যূনতম যোগ করা সময় দেখান।"],["They advise. The referee makes the final decision.","তাঁরা সাহায্য করেন, চূড়ান্ত সিদ্ধান্ত রেফারির।"]]},
"var":{"n":"VAR","u":"video-assistant-referee-var-protocol","t":["Video review (VAR)","ভিডিও রিভিউ (VAR)"],"k":"video replay screen ভার","f":[["VAR steps in only for a clear and obvious error or a serious missed incident.","শুধু স্পষ্ট ভুল বা চোখ এড়িয়ে যাওয়া গুরুতর ঘটনায় VAR সাহায্য করে।"],["It covers goals, penalties, direct red cards, a red card from a clearly wrong second yellow, and a card shown to the wrong player.","এর আওতায় আছে গোল, পেনাল্টি, সরাসরি লাল কার্ড, স্পষ্ট ভুল দ্বিতীয় হলুদ থেকে লাল কার্ড, আর ভুল খেলোয়াড়কে দেখানো কার্ড।"],["A competition may also choose to check a clearly wrong corner, if that does not delay the restart.","প্রতিযোগিতা চাইলে স্পষ্ট ভুল কর্নারও দেখা যায়, যদি তাতে খেলা শুরু হতে দেরি না হয়।"]]},
"time":{"n":7,"u":"the-duration-of-the-match","t":["Match time","ম্যাচের সময়"],"k":"90 minutes half stoppage added injury time সময় বিরতি","f":[["A match has two halves of 45 minutes, with a break of up to 15 minutes.","৪৫ মিনিট করে দুই অর্ধ, মাঝে সর্বোচ্চ ১৫ মিনিটের বিরতি।"],["The referee adds time for substitutions, injuries, VAR checks, celebrations and other delays.","বদলি, চোট, VAR, উদ্‌যাপন ও অন্য দেরির জন্য রেফারি বাড়তি সময় যোগ করেন।"],["The board shows the minimum added time. The referee may play more, but not less.","বোর্ডে দেখানো সময়টা ন্যূনতম। রেফারি তা বাড়াতে পারেন, কমাতে পারেন না।"]]},
"kickoff":{"n":8,"u":"the-start-and-restart-of-play","t":["Kick-off and dropped ball","কিক-অফ ও ড্রপ বল"],"k":"start coin toss centre শুরু টস","f":[["The team that wins the coin toss chooses a goal to attack or takes the kick-off.","টসজয়ী দল কোন গোলে আক্রমণ করবে তা বেছে নেয়, অথবা কিক-অফ নেয়।"],["Everyone except the kicker must be in their own half. Opponents stay 9.15 m from the ball.","যে কিক নেবে সে ছাড়া সবাই নিজের অর্ধে থাকবে। প্রতিপক্ষ বল থেকে ৯.১৫ মিটার দূরে থাকবে।"],["You can score directly from a kick-off, but only against the other team.","কিক-অফ থেকে সরাসরি গোল করা যায়, তবে শুধু প্রতিপক্ষের জালে।"]]},
"inout":{"n":9,"u":"the-ball-in-and-out-of-play","t":["Ball in or out","বল মাঠের ভেতরে না বাইরে"],"k":"line crossed out post লাইন","f":[["The ball is out only when all of it has crossed the line, on the ground or in the air.","মাটিতে বা শূন্যে, পুরো বল দাগ পার হলে তবেই বল বাইরে।"],["If it bounces back off a post, the crossbar or a corner flag and stays on the pitch, play goes on.","পোস্ট, ক্রসবার বা কর্নার পতাকায় লেগে মাঠেই থাকলে খেলা চলবে।"]]},
"goal":{"n":10,"u":"determining-the-outcome-of-a-match","t":["Goals and shoot-outs","গোল ও টাইব্রেকার"],"k":"score win draw extra time penalties টাইব্রেকার জয় ড্র","f":[["It is a goal when all of the ball crosses the line between the posts and under the bar, and the scoring team has committed no offence.","দুই পোস্টের মাঝে ও বারের নিচ দিয়ে পুরো বল গোললাইন পার হলে গোল, যদি গোল করা দল কোনো অপরাধ না করে থাকে।"],["In a shoot-out each team takes five kicks. It ends early if one team cannot catch up.","টাইব্রেকারে প্রতি দল পাঁচটি কিক নেয়। এক দলের আর সমতায় ফেরার সুযোগ না থাকলে আগেই শেষ হয়।"],["If the scores are still level, the teams keep going, one kick each, until one is ahead.","তবু সমান থাকলে একটি করে কিক চলতে থাকে, যতক্ষণ না এক দল এগিয়ে যায়।"]]},
"offside":{"n":11,"u":"offside","t":["Offside","অফসাইড"],"k":"line flag position অফ সাইড","f":[["A player can be penalised if they are closer to the goal line than the ball and the second-last opponent when a team-mate plays the ball, and they then get involved.","সতীর্থ বল খেলার মুহূর্তে কেউ বল ও শেষ থেকে দ্বিতীয় প্রতিপক্ষের চেয়ে গোললাইনের কাছে থাকলে এবং তারপর খেলায় জড়ালে অফসাইড হতে পারে।"]]},
"fouls":{"n":12,"u":"fouls-and-misconduct","t":["Fouls and cards","ফাউল ও কার্ড"],"k":"yellow red handball tackle dogso হ্যান্ডবল হলুদ লাল ট্যাকল","f":[["Careless challenge: a foul, no card. Reckless, ignoring the danger: yellow card. Far too much force: red card.","অসতর্ক চ্যালেঞ্জ ফাউল, কার্ড নেই। বেপরোয়া হলে হলুদ কার্ড। অতিরিক্ত শক্তি ব্যবহার করলে লাল কার্ড।"],["Not every touch of the hand is handball. It is an offence if it is deliberate, if the arm makes the body unnaturally bigger, or if the player scores with it or straight after it.","হাতে বল লাগলেই হ্যান্ডবল নয়। ইচ্ছাকৃত হলে, হাত শরীরকে অস্বাভাবিকভাবে বড় করলে, কিংবা হাতে লেগে সরাসরি বা ঠিক পরেই সেই খেলোয়াড় গোল করলে অপরাধ।"],["Two yellow cards in one match make a red card.","এক ম্যাচে দুটি হলুদ কার্ড মানে লাল কার্ড।"],["A goalkeeper who holds the ball for more than eight seconds gives the other team a corner.","গোলরক্ষক আট সেকেন্ডের বেশি বল হাতে রাখলে প্রতিপক্ষ কর্নার পায়।"]]},
"freekick":{"n":13,"u":"free-kicks","t":["Free kicks","ফ্রি কিক"],"k":"direct indirect wall সরাসরি পরোক্ষ দেয়াল","f":[["You can score straight from a direct free kick. From an indirect one, another player must touch the ball first.","সরাসরি ফ্রি কিক থেকে সোজা গোল করা যায়। পরোক্ষ ফ্রি কিকে আগে অন্য কোনো খেলোয়াড়ের বল ছুঁতে হবে।"],["The referee holds one arm up to show that the kick is indirect.","এক হাত ওপরে তুলে রেফারি বোঝান কিকটি পরোক্ষ।"],["Opponents stay 9.15 m from the ball. Attackers stay at least 1 m from a wall of three or more.","প্রতিপক্ষ বল থেকে ৯.১৫ মিটার দূরে থাকবে। তিন বা বেশি জনের দেয়াল থেকে আক্রমণকারীরা অন্তত ১ মিটার দূরে থাকবে।"]]},
"penalty":{"n":14,"u":"the-penalty-kick","t":["Penalty kick","পেনাল্টি কিক"],"k":"spot kick keeper পেনাল্টি","f":[["The kick is taken from 11 m, by one named player.","১১ মিটার দূর থেকে নির্ধারিত একজন খেলোয়াড় কিক নেয়।"],["When the ball is kicked, the goalkeeper needs part of one foot on, in line with, or behind the goal line.","কিকের মুহূর্তে গোলরক্ষকের অন্তত এক পায়ের কিছু অংশ গোললাইনে, লাইন বরাবর বা পেছনে থাকতে হবে।"],["If the kicker accidentally touches it twice as they kick and it goes in, the kick is retaken.","কিকের সময় ভুল করে দুবার স্পর্শ হয়ে বল জালে গেলে কিক আবার নেওয়া হয়।"]]},
"throwin":{"n":15,"u":"the-throw-in","t":["Throw-in","থ্রো-ইন"],"k":"throw sideline hands টাচলাইন","f":[["Use both hands, from behind and over the head, with part of each foot on or behind the touchline.","দুই হাতে, মাথার পেছন থেকে ওপর দিয়ে ছুড়তে হবে। দুই পায়ের কিছু অংশ টাচলাইনে বা তার বাইরে মাটিতে থাকবে।"],["You cannot score directly from a throw-in.","থ্রো-ইন থেকে সরাসরি গোল হয় না।"],["If a team wastes time, the referee counts down five seconds. After that the other team gets the throw.","সময় নষ্ট করলে রেফারি পাঁচ সেকেন্ড গোনেন। তারপরও না নিলে থ্রো পায় অন্য দল।"]]},
"goalkick":{"n":16,"u":"the-goal-kick","t":["Goal kick","গোল কিক"],"k":"keeper restart গোলকিক","f":[["It is given when an attacker was last to touch the ball before it crossed the goal line with no goal.","আক্রমণকারীর শেষ স্পর্শে বল গোললাইন পার হয়েছে কিন্তু গোল হয়নি, তখন গোল কিক।"],["Take it from anywhere in the goal area. Opponents wait outside the penalty area until the ball moves.","গোল এরিয়ার যেকোনো জায়গা থেকে নেওয়া যায়। বল না নড়া পর্যন্ত প্রতিপক্ষ পেনাল্টি এরিয়ার বাইরে থাকবে।"],["If a team wastes time, the referee counts down five seconds. After that the other team gets a corner.","সময় নষ্ট করলে রেফারি পাঁচ সেকেন্ড গোনেন। তারপরও না নিলে অন্য দল কর্নার পায়।"]]},
"corner":{"n":17,"u":"the-corner-kick","t":["Corner kick","কর্নার কিক"],"k":"flag কর্নার","f":[["It is given when a defender was last to touch the ball before it crossed the goal line with no goal.","রক্ষণকারী দলের শেষ স্পর্শে বল গোললাইন পার হয়েছে কিন্তু গোল হয়নি, তখন কর্নার।"],["Opponents stay 9.15 m from the corner arc until the ball moves.","বল না নড়া পর্যন্ত প্রতিপক্ষ কর্নারের বৃত্তচাপ থেকে ৯.১৫ মিটার দূরে থাকবে।"],["You can score directly from a corner, against the other team.","কর্নার থেকে সরাসরি প্রতিপক্ষের জালে গোল করা যায়।"]]}},
"GROUPS":[
[["Before the match","ম্যাচের আগে"],"field ball players kit"],
[["Who decides","সিদ্ধান্ত কার"],"referee officials var"],
[["Playing and scoring","খেলা ও গোল"],"time kickoff inout goal"],
[["Offside","অফসাইড"],"offside"],
[["Fouls and what follows","ফাউল ও তার ফল"],"fouls freekick penalty"],
[["When the ball goes out","বল বাইরে গেলে"],"throwin goalkick corner"]],
"Q":[
{"t":["Why was that goal cancelled?","গোলটা বাতিল হলো কেন?"],"k":"disallowed","f":[["A team-mate or the scorer was offside.","গোলদাতা বা তার কোনো সতীর্থ অফসাইডে ছিল।"],["The scoring team committed a foul or handball before the ball went in.","বল জালে যাওয়ার আগে গোল করা দল ফাউল বা হ্যান্ডবল করেছে।"],["The ball had already gone out, or not all of it crossed the goal line.","বল আগেই বাইরে চলে গিয়েছিল, অথবা পুরো বল গোললাইন পার হয়নি।"]],"r":["offside","fouls","inout"]},
{"t":["Why was that a red card?","লাল কার্ড কেন দেখানো হলো?"],"k":"sent off","f":[["The player used far too much force, or hit, bit or spat at someone.","অতিরিক্ত শক্তি ব্যবহার করেছে, অথবা কাউকে আঘাত করেছে, কামড়েছে বা থুতু দিয়েছে।"],["They stopped a goal or an obvious scoring chance with a foul or handball. Some of these cases are yellow instead.","ফাউল বা হ্যান্ডবল করে নিশ্চিত গোল বা স্পষ্ট গোলের সুযোগ নষ্ট করেছে। কিছু ক্ষেত্রে এতে হলুদ কার্ড হয়।"],["They used offensive, insulting or abusive language.","আপত্তিকর, অপমানজনক বা গালিগালাজের ভাষা ব্যবহার করেছে।"],["It was their second yellow card.","এটি ছিল তার দ্বিতীয় হলুদ কার্ড।"]],"r":["fouls","var"]},
{"t":["Why was there no offside flag?","অফসাইডের পতাকা উঠল না কেন?"],"k":"onside","f":[["They were level or in their own half when the ball was played, and ran forward afterwards.","বল খেলার মুহূর্তে তারা সমান লাইনে বা নিজেদের অর্ধে ছিল, দৌড়েছে তার পরে।"],["The ball came directly from a goal kick, throw-in or corner.","বল সরাসরি গোল কিক, থ্রো-ইন বা কর্নার থেকে এসেছে।"],["They were in an offside position but did not get involved.","তারা অফসাইড অবস্থানে ছিল, কিন্তু খেলায় জড়ায়নি।"],["The assistant may also wait to see how the attack ends before raising the flag.","আক্রমণের শেষ দেখে তারপর পতাকা তুলতেও সহকারী রেফারি অপেক্ষা করতে পারেন।"]],"r":["offside"]},
{"t":["Why was the penalty taken again?","পেনাল্টি আবার নেওয়া হলো কেন?"],"k":"retake retaken","f":[["The goalkeeper left the line too early and saved it.","গোলরক্ষক আগেই লাইন ছেড়ে এগিয়ে এসে বল ঠেকিয়েছে।"],["The kicker's team-mate ran in too early and the ball went in.","কিকারের সতীর্থ আগেই ঢুকে পড়েছে এবং বল জালে গেছে।"],["The kicker accidentally touched the ball twice as they kicked, and it went in.","কিকের সময় ভুল করে দুবার স্পর্শ হয়েছে এবং বল জালে গেছে।"]],"r":["penalty"]},
{"t":["Why a corner when the keeper had the ball?","বল গোলরক্ষকের হাতে, তবু কর্নার কেন?"],"k":"eight seconds 8","f":[["The goalkeeper held the ball for more than eight seconds. The referee counts the last five with a raised hand.","গোলরক্ষক আট সেকেন্ডের বেশি বল ধরে রেখেছে। শেষ পাঁচ সেকেন্ড রেফারি হাত তুলে গোনেন।"],["A corner is also given if a team delays its goal kick past the five-second countdown.","পাঁচ সেকেন্ড গোনার মধ্যেও গোল কিক না নিলে কর্নার দেওয়া হয়।"]],"r":["fouls","goalkick"]},
{"t":["Why is that player waiting off the pitch?","ওই খেলোয়াড় মাঠের বাইরে দাঁড়িয়ে কেন?"],"k":"injury treatment","f":[["Their injury stopped play, so they must wait one minute after the restart.","তার চোটে খেলা থেমেছিল, তাই খেলা শুরুর পর এক মিনিট অপেক্ষা করতে হচ্ছে।"],["They may be a substitute whose team-mate took more than 10 seconds to leave.","হতে পারে সে বদলি খেলোয়াড়, আর যার জায়গায় নামবে সে মাঠ ছাড়তে ১০ সেকেন্ডের বেশি নিয়েছে।"]],"r":["referee","players"]}],
"NEW":[
[5,["seconds","সেকেন্ড"],["A delayed throw-in gets a five-second countdown. Too slow, and the other team takes it.","থ্রো-ইনে দেরি করলে পাঁচ সেকেন্ড গোনা হয়। তাতেও না নিলে থ্রো পায় অন্য দল।"]],
[5,["seconds","সেকেন্ড"],["A delayed goal kick gets the same countdown. Too slow, and it becomes a corner.","গোল কিকে দেরি করলেও একই গণনা। তাতেও না নিলে অন্য দল কর্নার পায়।"]],
[10,["seconds","সেকেন্ড"],["A player being replaced must leave within ten seconds, or the substitute has to wait.","বদলি হওয়া খেলোয়াড়কে দশ সেকেন্ডের মধ্যে মাঠ ছাড়তে হবে, নইলে নতুনজনকে অপেক্ষা করতে হয়।"]],
[1,["minute","মিনিট"],["A player whose injury stops play usually stays off for one minute after the restart.","যার চোটে খেলা থামে, খেলা শুরুর পর তাকে সাধারণত এক মিনিট বাইরে থাকতে হয়।"]],
[2,["yellows","হলুদ"],["VAR can now correct a red card that came from a clearly wrong second yellow.","স্পষ্ট ভুল দ্বিতীয় হলুদ থেকে আসা লাল কার্ড এখন VAR শুধরাতে পারে।"]]],
"IN":[
{"t":["They play the ball","সে বল খেলে"],"p":["Touching a ball that a team-mate passed is enough.","সতীর্থের দেওয়া বল ছুঁলেই যথেষ্ট।"],"us":[[38,12],[18,37]],"them":[[34,3],[27,21],[50,20]],"path":[[19,34.6],[36.8,14]]},
{"t":["They block the keeper's view","সে গোলরক্ষকের চোখ আড়াল করে"],"p":["Standing in the way of an opponent who needs to see the ball counts, even without a touch.","বল না ছুঁলেও প্রতিপক্ষের দৃষ্টি স্পষ্টভাবে আড়াল করলে অপরাধ।"],"us":[[34,9],[36,33]],"them":[[33.5,3],[20,18],[49,17]],"path":[[36,30.6],[36.9,1]]},
{"t":["They challenge an opponent","সে প্রতিপক্ষকে চ্যালেঞ্জ করে"],"p":["Going for the ball with an opponent, or clearly affecting their chance to play it.","বলের জন্য প্রতিপক্ষের সঙ্গে লড়াই করা, বা তার বল খেলায় স্পষ্ট বাধা দেওয়া।"],"us":[[39,9.5],[14,34]],"them":[[36.5,6],[24,20],[51,19]],"path":[[15,31.6],[37,8.6]]},
{"t":["They use a rebound","সে ফিরতি বল কাজে লাগায়"],"p":["The ball comes back off the post, or off an opponent by deflection or save, to a player who was already offside.","পোস্টে লেগে, বা প্রতিপক্ষের গায়ে লেগে কিংবা সেভ হয়ে বল আসে আগে থেকেই অফসাইডে থাকা খেলোয়াড়ের কাছে।"],"us":[[46,8],[28,31]],"them":[[33,2.5],[22,19],[52,18]],"path":[[28.6,28.6],[37.8,0.4],[44.6,6.4]]}],
"OUT":[
{"t":["Straight from a throw-in","সরাসরি থ্রো-ইন থেকে"],"p":["The first player to receive the throw cannot be offside.","থ্রো থেকে সরাসরি বল পেলে অফসাইড হয় না।"],"us":[[22,11],[-0.3,27]],"them":[[34,3],[28,20],[46,19]],"path":[[1,25],[20,12.6]]},
{"t":["Straight from a corner","সরাসরি কর্নার থেকে"],"p":["It applies again once the ball is next played by a team-mate.","এরপর সতীর্থ আবার বল খেললেই অফসাইডের নিয়ম ফিরে আসে।"],"us":[[38,5],[-0.2,-1.6]],"them":[[34,1.5],[28,9],[44,10]],"path":[[0.7,0.7],[36,3.8]]},
{"t":["Straight from a goal kick","সরাসরি গোল কিক থেকে"],"p":["A long goal kick can go directly to a player behind the whole defence.","লম্বা গোল কিক সরাসরি পুরো রক্ষণের পেছনের খেলোয়াড়ের কাছে গেলেও সমস্যা নেই।"],"us":[[38,14]],"them":[[34,3],[26,25],[48,24]],"path":[[31,43],[37.4,16.6]]},
{"t":["An opponent plays it to them","প্রতিপক্ষই বল দিয়ে দিলে"],"p":["A defender deliberately plays the ball, even badly. A deflection or a save is different.","ডিফেন্ডার ইচ্ছা করে বল খেলেছে, খারাপভাবে হলেও। গায়ে লেগে আসা বা সেভ আলাদা ব্যাপার।"],"us":[[42,10],[14,36]],"them":[[34,3],[26,24],[50,22]],"path":[[27,21.8],[40.6,11.6]]}],
"QUIZ":[
{"id":"level-at-pass","line":1,"off":0,"t":["The attacker is exactly level with the second-last defender when the pass is played, then runs through and scores.","পাস দেওয়ার মুহূর্তে আক্রমণকারী শেষ থেকে দ্বিতীয় ডিফেন্ডারের ঠিক সমান লাইনে, তারপর দৌড়ে গিয়ে গোল করে।"],"a":["Level is onside. What counts is the moment of the pass, not where they finish.","সমান লাইনে থাকলে অনসাইড। কোথায় গিয়ে থামল তা নয়, পাসের মুহূর্তটাই আসল।"],"us":[[39,20],[18,36]],"them":[[34,3],[28,20],[50,24]],"path":[[19,33.6],[40,8]]},
{"id":"blocks-keeper-view","line":1,"off":1,"t":["A team-mate shoots. The marked attacker never touches the ball, but stands right in the goalkeeper's line of sight.","সতীর্থ শট নেয়। চিহ্নিত আক্রমণকারী বল ছোঁয় না, কিন্তু ঠিক গোলরক্ষকের দৃষ্টির সামনে দাঁড়িয়ে।"],"a":["Clearly blocking an opponent’s view of the ball is getting involved. Indirect free kick.","প্রতিপক্ষের দৃষ্টি স্পষ্টভাবে আড়াল করা মানেই খেলায় জড়ানো। পরোক্ষ ফ্রি কিক।"],"us":[[34,8],[36,32]],"them":[[33.6,2.5],[20,17],[50,17]],"path":[[36,29.6],[36.9,1]]},
{"id":"straight-from-throw-in","line":0,"off":0,"t":["A throw-in goes directly to an attacker standing behind every defender.","থ্রো-ইন সরাসরি যায় সব ডিফেন্ডারের পেছনে দাঁড়ানো আক্রমণকারীর কাছে।"],"a":["There is no offside offence directly from a throw-in, goal kick or corner.","থ্রো-ইন, গোল কিক বা কর্নার থেকে সরাসরি বল পেলে অফসাইড নেই।"],"us":[[20,9],[-0.3,24]],"them":[[34,3],[30,18],[46,20]],"path":[[1,22],[18.4,10.4]]},
{"id":"behind-the-ball","line":1,"off":0,"t":["The winger reaches the goal line and passes back. The attacker has only the keeper in front, but is behind the ball.","উইঙ্গার গোললাইনের কাছে গিয়ে পেছনে পাস দেয়। আক্রমণকারীর সামনে শুধু গোলরক্ষক, তবে সে বলের পেছনে।"],"a":["You must be ahead of the ball to be in an offside position.","অফসাইড অবস্থানে থাকতে হলে বলেরও সামনে থাকতে হয়।"],"us":[[36,9],[53,4.6]],"them":[[37,2],[24,16],[46,17]],"path":[[51,3.4],[38.6,8]]},
{"id":"rebound-off-post","line":1,"off":1,"t":["A shot hits the post and comes back to an attacker who was ahead of the defenders when the shot was taken. They score.","শট পোস্টে লেগে ফিরে আসে এমন আক্রমণকারীর কাছে, যে শটের মুহূর্তে ডিফেন্ডারদের সামনে ছিল। সে গোল করে।"],"a":["They gained an advantage from being offside when the team-mate shot. The post does not reset it.","সতীর্থের শটের সময় অফসাইডে থেকে সে সুবিধা পেয়েছে। পোস্টে লাগলে নতুন করে হিসাব শুরু হয় না।"],"us":[[45,8],[29,32]],"them":[[33,2.5],[22,18],[52,17]],"path":[[29.4,29.6],[37.8,0.4],[43.6,6.4]]}],
"DET":[
[["Which body parts count?","শরীরের কোন অংশ ধরা হয়?"],["Any part of the head, body or feet. Hands and arms do not count, for attackers, defenders or goalkeepers. The arm ends at the bottom of the armpit.","মাথা, শরীর বা পায়ের যেকোনো অংশ। হাত ও বাহু ধরা হয় না, গোলরক্ষকেরও না। বাহুর সীমা বগলের নিচ পর্যন্ত।"]],
[["Does the goalkeeper have to be the last player?","গোলরক্ষককেই কি শেষ খেলোয়াড় হতে হবে?"],["No. Count any two opponents. If the keeper has come forward, two outfield defenders, or a defender and the keeper, can set the line.","না। যেকোনো দুজন প্রতিপক্ষ ধরা হয়। গোলরক্ষক এগিয়ে এলে লাইন ঠিক হতে পারে দুজন ডিফেন্ডার, কিংবা একজন ডিফেন্ডার ও গোলরক্ষক দিয়ে।"]],
[["When exactly is the moment of the pass?","পাসের মুহূর্ত ঠিক কোনটি?"],["The first contact with the ball. The one exception is a throw by the goalkeeper, where the last contact counts.","বলে প্রথম স্পর্শের মুহূর্ত। একমাত্র ব্যতিক্রম গোলরক্ষকের হাতে ছোড়া বল, সেখানে শেষ স্পর্শ ধরা হয়।"]],
[["What is a deliberate play by a defender?","ডিফেন্ডারের ইচ্ছাকৃত খেলা কাকে বলে?"],["The defender had control of what they were doing and could pass, keep or clear the ball, even if they got it wrong. A ball that simply hits them, or a last-second stretch, is usually a deflection.","ডিফেন্ডারের নিয়ন্ত্রণ ছিল এবং সে পাস দিতে, বল রাখতে বা সরাতে পারত, ভুল করলেও। বল শুধু গায়ে লাগলে বা শেষ মুহূর্তে পা বাড়ালে সেটি সাধারণত ডিফ্লেকশন।"]],
[["Can a defender step off the pitch to catch someone offside?","ডিফেন্ডার মাঠের বাইরে গিয়ে কাউকে অফসাইডে ফেলতে পারে?"],["No. They are treated as being on the line until play next stops, or until their team plays the ball out of its penalty area towards halfway. Leaving deliberately is a yellow card.","না। খেলা না থামা পর্যন্ত, বা তার দল বল মাঝমাঠের দিকে নিজেদের পেনাল্টি এরিয়ার বাইরে না পাঠানো পর্যন্ত, তাকে লাইনের ওপর ধরা হয়। ইচ্ছা করে বের হলে হলুদ কার্ড।"]],
[["Where is the free kick taken?","ফ্রি কিক কোথা থেকে হয়?"],["It is an indirect free kick from where the offence happened, meaning where the player got involved. That can even be in their own half.","যেখানে অপরাধ হয়েছে, অর্থাৎ যেখানে খেলোয়াড় খেলায় জড়িয়েছে, সেখান থেকে পরোক্ষ ফ্রি কিক। সেটি তার নিজের অর্ধেও হতে পারে।"]]]};
/* The last copy that came from Supabase, so the newest rules show at once and without internet. */
try{const c=JSON.parse(localStorage.getItem('rules-content'));if(c?.v===1&&c.QUIZ?.length)({LAW,GROUPS,Q,NEW,IN,OUT,QUIZ,DET}=c)}catch{}
const SPOTS=[['goal',96,34,['Goal','গোল']],['corner',95,60,['Corner','কর্নার']],['penalty',86,34,['Penalty','পেনাল্টি']],['offside',73,34,['Offside','অফসাইড'],1],['fouls',64,13,['Fouls','ফাউল']],['freekick',64,55,['Free kick','ফ্রি কিক']],['kickoff',50,34,['Kick-off','কিক-অফ']],['throwin',42,10,['Throw-in','থ্রো-ইন']],['players',42,56,['Substitutes','বদলি']],['referee',32,34,['Referee','রেফারি']],['inout',20,11,['Ball out','বল বাইরে']],['var',20,57,['VAR','VAR']],['goalkick',8,34,['Goal kick','গোল কিক']]];
/* ---------- drawings ---------- */
const stripes=(w,h,n,v)=>Array.from({length:n},(_,i)=>i%2?'':v?`<rect x="${i*w/n}" width="${w/n}" height="${h}" fill="var(--grass2)"/>`:`<rect y="${i*h/n}" width="${w}" height="${h/n}" fill="var(--grass2)"/>`).join('');
const box=`<path d="M13.84 0V16.5H54.16V0M24.84 0V5.5H43.16V0M26.7 16.5A9.15 9.15 0 0 0 41.3 16.5M1 0A1 1 0 0 1 0 1M67 0A1 1 0 0 0 68 1"/><circle cx="34" cy="11" r=".25" fill="#fff"/><path d="M30.34 0V-2.4H37.66V0" stroke-width=".6"/>`;
const full=`<g fill="none" stroke="#fff" stroke-width=".35"><rect width="68" height="105"/><path d="M0 52.5H68"/><circle cx="34" cy="52.5" r="9.15"/>${box}<g transform="translate(68 105) rotate(180)">${box}</g></g>`;
const mapSVG=`<svg class="tall" viewBox="-1 -3 70 111" preserveAspectRatio="none" aria-hidden="true">${stripes(68,105,10)}${full}</svg><svg class="wide" viewBox="-3 -1 111 70" preserveAspectRatio="none" aria-hidden="true"><g transform="translate(105 0) rotate(90)">${stripes(68,105,10)}${full}</g></svg>`;
const C={us:'var(--card)',them:'#1a2c78',gk:'#ff9ec4'};
const man=(c,key)=>`${key?'<circle class="halo" r="3.4" fill="#ffffff33" stroke="#fff" stroke-width=".35"/>':''}<ellipse cx=".5" cy=".7" rx="2.5" ry="1.4" fill="#0003"/><ellipse rx="2.4" ry="1.3" fill="${c}" stroke="#fff" stroke-width=".35"/><circle r=".95" fill="#4a2c1c"/>`;
const ballS=`<circle cx=".3" cy=".4" r=".95" fill="#0003"/><circle r=".9" fill="#fff" stroke="#2b0811" stroke-width=".3"/><circle r=".35" fill="#2b0811"/>`;
const at=(p,s)=>`<g transform="translate(${p[0]} ${p[1]})">${s}</g>`;
function scene(s,line,id){
 const opp=s.them.map(p=>p[1]-1.3).sort((a,b)=>a-b),y=opp[1];
 const pts=s.path;
 return `<svg viewBox="-2 -4 72 48" role="img" aria-label="${t(s.alt||s.t)}"><defs><marker id="m${id}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6z" fill="#fff"/></marker></defs><rect x="-2" y="-4" width="72" height="48" fill="var(--grass)"/>${stripes(68,44,6)}<g fill="none" stroke="#fff" stroke-width=".35"><path d="M0 44V0H68V44"/>${box}</g>${line?`<path d="M0 ${y}H68" stroke="var(--red)" stroke-width=".9"/><path d="M0 ${y}H68" stroke="#fff" stroke-width=".3" stroke-dasharray="1.6 1.6"/>`:''}<polyline points="${pts.map(p=>p.join()).join(' ')}" fill="none" stroke="#fff" stroke-width=".7" stroke-dasharray="1.6 1" marker-end="url(#m${id})"/>${s.them.map((p,i)=>at(p,man(i?C.them:C.gk))).join('')}${s.us.map((p,i)=>at(p,man(C.us,!i))).join('')}${at(s.path[0],ballS)}</svg>`}
/* ---------- home ---------- */
const lawNo=l=>l.n==='VAR'?'VAR':num(l.n);
const finder=()=>`<div class="search"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6"/><path d="M13 13l5 5"/></svg><label for="find">${t(['Search the rules','নিয়ম খুঁজুন'])}</label><input id="find" type="search" autocomplete="off" placeholder="${t(['Handball, red card, throw-in','হ্যান্ডবল, লাল কার্ড, থ্রো-ইন'])}"><div class="hits" id="hits" aria-live="polite" hidden></div></div>`;
function home(){
 $('#app').innerHTML=`<section class="band hero"><div><h1>${t(['Tap the pitch to find a rule','মাঠে ট্যাপ করে নিয়ম খুঁজুন'])}</h1><p class="lead">${t(['Every football rule in short, plain words, for new fans and players. Updated for the 2026/27 season.','ফুটবলের সব নিয়ম ছোট ও সহজ ভাষায়, নতুন দর্শক ও খেলোয়াড়দের জন্য। ২০২৬/২৭ মৌসুম অনুযায়ী।'])}</p>
 ${finder()}</div>
 <div class="bowl"><div class="map">${mapSVG}${SPOTS.map(s=>`<button style="--l:${s[1]/1.05};--a:${s[2]/.68}" data-law="${s[0]}"${s[4]?' class="hot"':''}><span>${t(s[3])}</span></button>`).join('')}</div></div></section>
 <section class="band"><h2>${t(['What just happened?','এইমাত্র কী হলো?'])}</h2><p class="lead">${t(['Watching a match? Pick what you saw.','ম্যাচ দেখছেন? যা দেখলেন তা বেছে নিন।'])}</p><div class="swipe qs">${Q.map((q,i)=>`<button data-q="${i}"${/sent off/.test(q.k)?' class="sent"':''}>${t(q.t)}</button>`).join('')}</div></section>
 <section class="band"><a class="sevenlink" href="#game"><b>${num(7)}–${num(0)}</b><div><h2>${t(['Win all seven','সাতে সাত'])}</h2><p>${t(['Build a team from past World Cup squads and try to win every match.','পুরোনো বিশ্বকাপের দল থেকে একাদশ গড়ুন, সব ম্যাচ জেতার চেষ্টা করুন।'])}</p></div></a></section>
 ${Account.invite()}
 <section class="band" id="install" hidden></section>`;
 $('#find').addEventListener('input',search);installCard();
}
function rules(){
 $('#app').innerHTML=`<section class="band"><h1>${t(['All the rules','সব নিয়ম'])}</h1><p class="lead">${t(['Tap a rule to read it in a few short lines.','যেকোনো নিয়মে ট্যাপ করে কয়েক লাইনে পড়ে নিন।'])}</p>${finder()}<div class="groups">${GROUPS.map(g=>`<div><h2>${t(g[0])}</h2><div class="list">${g[1].split(' ').map(k=>`<button data-law="${k}"><i>${lawNo(LAW[k])}</i>${t(LAW[k].t)}</button>`).join('')}</div></div>`).join('')}</div></section>`;
 $('#find').addEventListener('input',search);
}
function news(){$('#app').innerHTML=`<section class="band"><h1>${t(['New this season','এই মৌসুমে নতুন'])}</h1><ul class="list new">${NEW.map(n=>`<li><b>${num(n[0])}<small>${t(n[1])}</small></b><p>${t(n[2])}</p></li>`).join('')}</ul></section>
 <section class="band ai"><div><span class="soon">${t(['Coming soon','শিগগিরই আসছে'])}</span><h2>${t(['AI referee','এআই রেফারি'])}</h2><p class="lead">${t(['Add a short video of a foul or any other moment. You will get a simple report on how it should be handled in a real match.','ফাউল বা যেকোনো মুহূর্তের ছোট ভিডিও দিন। আসল ম্যাচে সেটি কীভাবে সামলানো উচিত, তার সহজ রিপোর্ট পাবেন।'])}</p>${li([['What happened','কী ঘটেছে'],['The likely decision and any card','সম্ভাব্য সিদ্ধান্ত ও কার্ড'],['How play restarts','খেলা কীভাবে আবার শুরু হবে'],['The rule behind it, and how sure the AI is','কোন নিয়মে, আর এআই কতটা নিশ্চিত']])}<button class="btn" disabled>${t(['Add a video (not active yet)','ভিডিও দিন (এখনো চালু হয়নি)'])}</button></div>
 <div class="clip" aria-hidden="true"><svg viewBox="0 0 320 200"><rect width="320" height="200" fill="#4c0819"/><g fill="#c0405e">${Array.from({length:96},(_,i)=>`<circle cx="${(i%24)*14+(Math.floor(i/24)%2?7:0)}" cy="${12+Math.floor(i/24)*16}" r="5" ${i%5?'':'fill="#ffd21f"'}/>`).join('')}</g><path d="M0 74H320V200H0z" fill="#1c8a4a"/><path d="M0 104H320V142H0z" fill="#239653"/><path d="M0 172H320" stroke="#fff" stroke-width="3"/><ellipse cx="190" cy="166" rx="100" ry="7" fill="#0003"/><g stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M196 78L205 112" stroke="#ffd21f" stroke-width="21"/><path d="M196 80L172 96M198 80L224 92" stroke="#ffd21f" stroke-width="8"/><path d="M205 116L190 136L166 142M207 116L228 134L246 124" stroke="#7a4a30" stroke-width="10"/><path d="M190 136L168 142M228 134L244 125" stroke="#fff" stroke-width="8"/><path d="M92 136L62 150" stroke="#1a2c78" stroke-width="21"/><path d="M88 138L74 116M70 150L56 164" stroke="#7a4a30" stroke-width="8"/><path d="M98 142L128 152L156 158M98 146L112 164L92 166" stroke="#7a4a30" stroke-width="10"/><path d="M130 152L156 158" stroke="#fff" stroke-width="8"/></g><circle cx="192" cy="60" r="11" fill="#7a4a30"/><path d="M181 58a11 11 0 0 1 22-2z" fill="#1d0f0a"/><circle cx="50" cy="132" r="11" fill="#c98d67"/><path d="M39 131a11 11 0 0 1 21-4z" fill="#1d0f0a"/><circle cx="262" cy="156" r="10" fill="#fff" stroke="#2b0811" stroke-width="2"/><path d="M262 151l5 4-2 6h-6l-2-6z" fill="#2b0811"/><rect x="138" y="122" width="62" height="50" fill="none" stroke="#ffd21f" stroke-width="3"/><path d="M16 188H304" stroke="#ffffff88" stroke-width="4"/><path d="M16 188H170" stroke="#ffd21f" stroke-width="4"/><circle cx="170" cy="188" r="6" fill="#ffd21f"/></svg></div></section>`}
function referee(){
 $('#app').innerHTML=`<section class="band"><h1>${t(['You are the referee','এবার আপনি রেফারি'])}</h1><p class="lead">${t(['Look at each drawing and decide: offside, or play on?','ছবি দেখে সিদ্ধান্ত দিন: অফসাইড, নাকি খেলা চলবে?'])}</p><div class="prog" id="prog" aria-hidden="true"></div><div class="quiz" id="quiz"></div></section>`;
 quiz()}
const strip=s=>s.toLowerCase().replace(/[-\s]+/g,' ').trim();
const buildIndex=()=>[...Object.entries(LAW).map(([k,l])=>({a:`data-law="${k}"`,o:l})),...Q.map((q,i)=>({a:`data-q="${i}"`,o:q}))].map(e=>({...e,h:strip([...e.o.t,e.o.k].join(' ')),b:strip(e.o.f.flat().join(' ')+(e.o===LAW.offside?DET.flat(2).join(' '):''))}));
let IDX=buildIndex();
function search(){
 const w=strip($('#find').value).split(' ').filter(Boolean),h=$('#hits');h.hidden=!w.length;if(!w.length)return;
 const r=IDX.map(e=>({e,s:w.every(x=>e.h.includes(x))?2:w.every(x=>(e.h+' '+e.b).includes(x))?1:0})).filter(x=>x.s).sort((a,b)=>b.s-a.s).slice(0,6);
 h.innerHTML=r.length?r.map(({e})=>`<button ${e.a}>${t(e.o.t)}<small>${t(e.o.f[0]).slice(0,90)}…</small></button>`).join(''):`<p>${t(['No rule matches that. Try one word, such as "corner" or "card".','মিলছে না। একটি শব্দ লিখে দেখুন, যেমন "কর্নার" বা "কার্ড"।'])}</p>`}
function panel(label,title,body){
 const d=$('#dlg');
 d.innerHTML=`<div class="sheet"><div class="bar"><span>${label}</span><button class="btn line" id="shut">${t(['Close','বন্ধ করুন'])}</button></div><h2 id="dlg-t">${title}</h2>${body}</div>`;
 if(!d.open)d.showModal();d.scrollTop=0;$('#shut').onclick=()=>d.close()}
function sheet(o,law){
 panel(law?(o.n==='VAR'?t(['VAR protocol','VAR প্রটোকল']):t(['Law ','আইন '])+num(o.n)):t(['Possible reasons','সম্ভাব্য কারণ']),t(o.t),
 `<ul class="facts">${o.f.map(f=>`<li>${t(f)}</li>`).join('')}</ul>${law?`<p><a href="${IF}${o.u}/">${t(['Read the official wording','অফিসিয়াল নিয়ম পড়ুন (ইংরেজি)'])}</a></p>`:`<div class="row">${o.r.map(k=>`<button class="btn" data-law="${k}">${t(LAW[k].t)}</button>`).join('')}</div>`}`)}
/* ---------- offside page ---------- */
const PRE={
early:[['Too early','আগেই দৌড়'],{A:[44,13],B:[22,38],T:[[34,3],[24,21],[42,23],[56,27]]}],
level:[['Level','সমান লাইনে'],{A:[46,22],B:[22,40],T:[[34,3],[30,22],[54,26],[14,27]]}],
half:[['In own half','নিজের অর্ধে'],{A:[44,57],B:[24,64],T:[[34,9],[30,60],[52,62],[14,61]]}],
behind:[['Behind the ball','বলের পেছনে'],{A:[36,12],B:[56,6],T:[[38,2.6],[20,18],[46,22],[12,25]]}],
keeper:[['Keeper came out','গোলরক্ষক এগিয়ে'],{A:[44,15],B:[22,40],T:[[30,24],[38,8],[52,30],[14,31]]}]};
const SRC={pass:['Pass','পাস'],throwin:['Throw-in','থ্রো-ইন'],corner:['Corner','কর্নার'],goalkick:['Goal kick','গোল কিক']};
let S,src='pass',go=1,pre='early',played=null,raf=0;
const load=k=>{pre=k;S=structuredClone(PRE[k][1])};load('early');
const FR=1.3,BR=.9;
const ballPos=()=>src==='pass'?S.B:src==='throwin'?[.4,28]:src==='corner'?[.7,.7]:[34,71];
function judge(){
 const a=S.A[1]-FR,o=S.T.map(p=>p[1]-FR).sort((x,y)=>x-y)[1],b=ballPos()[1]-BR,e=.06;
 const line=Math.min(o,b,52.5),why=line===o?'opp':line===b?'ball':'half';
 let r;
 if(a>=52.5-e)r='half';else if(a>=b-e)r='ball';else if(Math.abs(a-o)<=e)r='level';else if(a>o)r='behind';else r='off';
 return{r,line,why,pos:r==='off'}}
const WHY={
half:['No part of the attacker’s head, body or feet is past the halfway line. Nobody can be offside in their own half.','আক্রমণকারীর মাথা, শরীর বা পায়ের কোনো অংশ মাঝরেখা পেরোয়নি। নিজের অর্ধে কেউ অফসাইড হয় না।'],
ball:['The attacker is not ahead of the ball.','আক্রমণকারী বলের সামনে নেই।'],
level:['The attacker is level with the second-last opponent. Level is fine.','আক্রমণকারী শেষ থেকে দ্বিতীয় প্রতিপক্ষের সমান লাইনে। সমান থাকলে সমস্যা নেই।'],
behind:['At least two opponents are level with or closer to the goal line than the attacker.','অন্তত দুজন প্রতিপক্ষ আক্রমণকারীর সমান লাইনে বা গোললাইনের আরও কাছে আছে।'],
off:['The attacker is past the halfway line, the ball and the second-last opponent. That is not an offence until they get involved.','আক্রমণকারী মাঝরেখা, বল ও শেষ থেকে দ্বিতীয় প্রতিপক্ষকে পেরিয়ে গেছে। তবে খেলায় না জড়ালে এটি অপরাধ নয়।']};
function verdict(){
 const j=judge(),res=src!=='pass';
 if(!played)return j.pos?(res?['',['No offside from this','এখান থেকে অফসাইড নেই'],['Receiving the ball directly from a goal kick, throw-in or corner is never an offside offence.','গোল কিক, থ্রো-ইন বা কর্নার থেকে সরাসরি বল পেলে অফসাইড হয় না।']]:['warn',['Offside position','অফসাইড অবস্থান'],WHY.off]):['',['Onside','অনসাইড'],WHY[j.r]];
 if(!go)return['',['Play on','খেলা চলবে'],j.pos&&!res?['The attacker was in an offside position but left the ball alone. That is allowed if they do not affect an opponent.','আক্রমণকারী অফসাইড অবস্থানে ছিল, কিন্তু বল ছেড়ে দিয়েছে। প্রতিপক্ষকে প্রভাবিত না করলে এটি বৈধ।']:['No offside offence here.','এখানে অফসাইডের অপরাধ নেই।']];
 if(j.pos&&!res)return['off',['Offside','অফসাইড'],['They were in an offside position when the ball was played, and then played it. Indirect free kick from the spot marked with a cross.','বল খেলার মুহূর্তে অফসাইড অবস্থানে ছিল, তারপর বল খেলেছে। ক্রস চিহ্নের জায়গা থেকে পরোক্ষ ফ্রি কিক।']];
 return['',['Play on','খেলা চলবে'],res?['The ball came directly from the restart, so there is no offence.','বল সরাসরি এই রিস্টার্ট থেকে এসেছে, তাই অপরাধ নেই।']:j.r==='ball'?['They were not ahead of the ball when it was played, so there is no offence.','বল খেলার মুহূর্তে সে বলের সামনে ছিল না, তাই অপরাধ নেই।']:['Running past the line after the ball is played is fine. Only the moment of the pass counts.','বল খেলার পরে দৌড়ে লাইন পেরোলে সমস্যা নেই। শুধু পাসের মুহূর্তটাই ধরা হয়।']]}
function drawSim(){
 const f=$('#field');if(!f)return;const j=judge(),b=ballPos(),k=played?played.k:0,mix=(p,q)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];
 const A=played&&go?mix(S.A,played.to):S.A,B=played?mix(b,played.ball):b,y=j.line;
 const lab={opp:['Second-last opponent','শেষ থেকে দ্বিতীয় প্রতিপক্ষ'],ball:['Level with the ball','বলের সমান লাইন'],half:['Halfway line','মাঝরেখা']}[j.why];
 const D=(id,p,s,n)=>`<g class="drag" tabindex="0" role="button" aria-label="${n}" data-d="${id}" transform="translate(${p[0]} ${p[1]})"><circle r="5" fill="transparent"/>${s}</g>`;
 const foc=document.activeElement?.dataset?.d;
 f.innerHTML=`<rect x="-3" y="-5" width="74" height="78" fill="var(--grass)"/>${stripes(68,73,10)}${src==='pass'?`<rect width="68" height="${Math.max(0,y)}" fill="#8c0f35" opacity=".62"/>`:''}<g fill="none" stroke="#fff" stroke-width=".35"><path d="M0 73V0H68V73M0 52.5H68M24.85 52.5A9.15 9.15 0 0 1 43.15 52.5A9.15 9.15 0 0 1 24.85 52.5"/>${box}</g>
 ${src==='pass'?`<path d="M0 ${y}H68" stroke="var(--red)" stroke-width=".9"/><path d="M0 ${y}H68" stroke="#fff" stroke-width=".35" stroke-dasharray="1.6 1.6"/><text x="${A[0]<34?67:1}" y="${y<8?y+3.6:y-1}" text-anchor="${A[0]<34?'end':'start'}" fill="#fff" stroke="#2b0811" stroke-width=".7" paint-order="stroke" font-size="3.1" font-weight="700">${t(lab)}</text>`:''}
 ${played?`<path d="M${b[0]} ${b[1]}L${B[0]} ${B[1]}" stroke="#fff" stroke-width=".5" stroke-dasharray="1.4 1"/>`:''}
 ${played&&go?`<g opacity=".55">${at(S.A,man(C.us))}</g>`:''}
 ${src==='goalkick'?'':at([b[0]+(src==='pass'?0:-1),b[1]+(src==='corner'?-2.6:2.5)],man(C.us))}
 ${S.T.map((p,i)=>D('t'+i,p,man(i?C.them:C.gk),i?t(['Defender','ডিফেন্ডার'])+' '+num(i):t(['Goalkeeper','গোলরক্ষক']))).join('')}
 ${D('a',A,man(C.us,1),t(['Attacker','আক্রমণকারী']))}
 ${src==='pass'?D('b',B,ballS,t(['Ball','বল'])):at(B,ballS)}
 ${played&&k===1&&go&&j.pos&&src==='pass'?`<path d="M${A[0]-3} ${A[1]-6}l3 3m0-3l-3 3" stroke="#fff" stroke-width="1"/>`:''}`;
 if(foc)f.querySelector(`[data-d="${foc}"]`)?.focus({preventScroll:true});
 const v=played&&k<1?['',['The ball is played','বল খেলা হয়েছে'],['The red line stays where it was at this moment.','লাল লাইন এই মুহূর্তের জায়গাতেই থাকে।']]:verdict(),c=$('#call');
 const h=`<strong>${t(v[1])}</strong><p>${t(v[2])}</p>`;c.className='call '+v[0];if(c.dataset.h!==h){c.dataset.h=h;c.innerHTML=h}
 $('#play').textContent=played?t(['Set up again','আবার সাজান']):t(['Play the ball','বল খেলুন']);
 $$('[data-pre]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.pre===pre));
 $$('[data-src]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.src===src));
 $$('[data-go]').forEach(e=>e.setAttribute('aria-pressed',+e.dataset.go===go))}
function reset(){cancelAnimationFrame(raf);played=null}
function play(){
 if(played){reset();return drawSim()}
 const to=[S.A[0]+(34-S.A[0])*.35,Math.max(6,S.A[1]-14)];
 played={k:0,to,ball:go?[to[0]-1.2,to[1]-2]:[Math.min(62,S.A[0]+13),Math.max(5,S.A[1]-7)]};
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){played.k=1;return drawSim()}
 const t0=performance.now(),step=n=>{if(!played)return;played.k=Math.min(1,Math.max(0,(n-t0)/1300));drawSim();if(played.k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
const get=d=>d==='a'?S.A:d==='b'?S.B:S.T[+d[1]];
function move(d,x,y,snap){
 const p=get(d);p[0]=Math.min(66,Math.max(2,x));p[1]=Math.min(69,Math.max(1.4,y));pre='';
 if(snap&&d==='a'){const o=S.T.map(q=>q[1]).sort((m,n)=>m-n)[1];if(Math.abs(p[1]-o)<.6)p[1]=o}
 drawSim()}
function bindSim(){
 const f=$('#field');let hold=null;
 const pt=e=>{const m=f.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return[q.x,q.y]};
 f.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-d]');if(!g)return;e.preventDefault();reset();const p=get(g.dataset.d),q=pt(e);hold={d:g.dataset.d,x:p[0]-q[0],y:p[1]-q[1]};f.setPointerCapture(e.pointerId);drawSim()});
 f.addEventListener('pointermove',e=>{if(!hold)return;const q=pt(e);move(hold.d,q[0]+hold.x,q[1]+hold.y,1)});
 for(const n of['pointerup','pointercancel'])f.addEventListener(n,()=>hold=null);
 f.addEventListener('touchstart',e=>{if(e.target.closest('[data-d]'))e.preventDefault()},{passive:false});
 f.addEventListener('keydown',e=>{const g=e.target.closest('[data-d]'),v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!g||!v)return;e.preventDefault();reset();const p=get(g.dataset.d);move(g.dataset.d,p[0]+v[0],p[1]+v[1],0)})}
let qi=0,ans=[];
function quiz(){
 const el=$('#quiz');if(!el)return;
 $('#prog').innerHTML=QUIZ.map((q,i)=>`<i class="${ans[i]===undefined?i===qi?'now':'':ans[i]===q.off?'ok':'no'}"></i>`).join('');
 if(qi>=QUIZ.length){const n=ans.filter((a,i)=>a===QUIZ[i].off).length;el.innerHTML=`<div class="q"><h3>${L?`${num(QUIZ.length)}টির মধ্যে ${num(n)}টি সঠিক`:`${n} of ${QUIZ.length} calls correct`}</h3><button class="btn" data-quiz="again">${t(['Start again','আবার শুরু করুন'])}</button></div>`;return}
 const q=QUIZ[qi],a=ans[qi],done=a!==undefined;
 el.innerHTML=scene({...q,alt:q.t},done&&q.line,'q')+`<div class="q"><p><b>${L?`${num(QUIZ.length)}টির ${num(qi+1)} নম্বর`:`Call ${qi+1} of ${QUIZ.length}`}</b></p><p>${t(q.t)}</p>${done?`<div class="call ${q.off?'off':''}" role="status"><strong>${q.off?t(['Offside','অফসাইড']):t(['Play on','খেলা চলবে'])}</strong><p>${a===q.off?t(['You got it right. ','আপনি ঠিক বলেছেন। ']):t(['Not this time. ','এবার হলো না। '])}${t(q.a)}</p></div><button class="btn" data-quiz="next">${qi+1<QUIZ.length?t(['Next call','পরেরটি']):t(['See your score','ফল দেখুন'])}</button>`:`<div class="pick"><button class="btn" data-quiz="1">${t(['Offside','অফসাইড'])}</button><button class="btn" data-quiz="0">${t(['Play on','খেলা চলবে'])}</button></div>`}</div>`}
const ex=(a,p,l)=>`<div class="swipe ex" tabindex="0" role="group" aria-label="${t(['Examples','উদাহরণ'])}">${a.map((s,i)=>`<div>${scene(s,l,p+i)}<h3>${t(s.t)}</h3><p>${t(s.p)}</p></div>`).join('')}</div>`;
const li=a=>`<ul class="facts">${a.map(x=>`<li>${t(x)}</li>`).join('')}</ul>`;
function offside(){
 const seg=(o,d)=>Object.entries(o).map(([k,v])=>`<button data-${d}="${k}">${t(v)}</button>`).join('');
 $('#app').innerHTML=`<section class="band"><h1>${t(['The offside rule','অফসাইডের নিয়ম'])}</h1><p class="lead">${t(['Drag the players or the ball. The red area is where the marked attacker would be in an offside position.','খেলোয়াড় বা বল টেনে সরান। লাল অংশে থাকলে চিহ্নিত আক্রমণকারী অফসাইড অবস্থানে।'])}</p>
 <div class="sim"><div><svg id="field" class="field" viewBox="-3 -5 74 78" aria-label="${t(['Offside pitch','অফসাইডের মাঠ'])}"></svg><div class="key"><span><i style="background:var(--card)"></i>${t(['Attackers','আক্রমণকারী'])}</span><span><i style="background:#1a2c78"></i>${t(['Defenders','ডিফেন্ডার'])}</span><span><i style="background:#ff9ec4"></i>${t(['Goalkeeper','গোলরক্ষক'])}</span></div></div>
 <div class="ctl"><div class="call" id="call" aria-live="polite"></div>
 <button class="btn" id="play"></button>
 <fieldset><legend>${t(['Try a situation','একটি পরিস্থিতি দেখুন'])}</legend><div class="seg">${seg(Object.fromEntries(Object.entries(PRE).map(([k,v])=>[k,v[0]])),'pre')}</div></fieldset>
 <fieldset><legend>${t(['The ball comes from a','বল আসছে'])}</legend><div class="seg">${seg(SRC,'src')}</div></fieldset>
 <fieldset><legend>${t(['Then the attacker','তারপর আক্রমণকারী'])}</legend><div class="seg"><button data-go="1">${t(['Plays the ball','বল খেলে'])}</button><button data-go="0">${t(['Leaves it alone','বল ছেড়ে দেয়'])}</button></div></fieldset></div></div></section>
 <section class="band"><h2>${t(['Ask three questions, in this order','পরপর তিনটি প্রশ্ন করুন'])}</h2><ol class="steps">
 ${[[['Were they in an offside position?','সে কি অফসাইড অবস্থানে ছিল?'],['Freeze the moment a team-mate plays the ball. They must be in the opponents’ half, and closer to the goal line than both the ball and the second-last opponent.','সতীর্থ বল খেলার মুহূর্তটি ধরুন। তাকে প্রতিপক্ষের অর্ধে এবং বল ও শেষ থেকে দ্বিতীয় প্রতিপক্ষ, দুটির চেয়েই গোললাইনের কাছে থাকতে হবে।']],
 [['Did they get involved?','সে কি খেলায় জড়িয়েছে?'],['Just being there is not an offence. They must play the ball, affect an opponent, or gain an advantage.','শুধু সেখানে থাকা অপরাধ নয়। তাকে বল খেলতে হবে, প্রতিপক্ষকে প্রভাবিত করতে হবে, বা সুবিধা নিতে হবে।']],
 [['Is there an exception?','কোনো ব্যতিক্রম আছে কি?'],['No offence if the ball came directly from a goal kick, throw-in or corner, or if an opponent deliberately played it.','বল সরাসরি গোল কিক, থ্রো-ইন বা কর্নার থেকে এলে, অথবা প্রতিপক্ষ ইচ্ছা করে বল খেলে থাকলে অপরাধ নয়।']]].map((s,i)=>`<li><b>${num(i+1)}</b><div><h3>${t(s[0])}</h3><p>${t(s[1])}</p></div></li>`).join('')}</ol></section>
 <section class="band"><h2>${t(['Four ways to get involved','খেলায় জড়ানোর চারটি উপায়'])}</h2><p class="lead">${t(['In each drawing the ringed attacker is already in an offside position, so each one is an offence.','প্রতিটি ছবিতে বৃত্ত দেওয়া আক্রমণকারী আগে থেকেই অফসাইড অবস্থানে, তাই প্রতিটিই অপরাধ।'])}</p>${ex(IN,'i',1)}</section>
 <section class="band"><h2>${t(['Four times it is not offside','যে চার সময় অফসাইড নয়'])}</h2><p class="lead">${t(['The attacker is behind the defence, and play still goes on.','আক্রমণকারী রক্ষণের পেছনে, তবু খেলা চলবে।'])}</p>${ex(OUT,'o',0)}</section>
 <section class="band"><h2>${t(['Now make the call','এবার সিদ্ধান্ত আপনার'])}</h2><p class="lead">${t(['Five offside situations. You are the referee.','পাঁচটি অফসাইড পরিস্থিতি। রেফারি আপনি।'])}</p><a class="btn go" href="#referee">${t(['Start the quiz','কুইজ শুরু করুন'])}</a></section>
 <section class="band two"><div><h2>${t(['When you are watching','খেলা দেখার সময়'])}</h2>${li([
 ['Look at the defenders when the pass is hit, not when the attacker gets the ball.','আক্রমণকারী বল পাওয়ার সময় নয়, পাস দেওয়ার মুহূর্তে ডিফেন্ডারদের দেখুন।'],
 ['A late flag is normal. The assistant may wait to see how the attack ends.','দেরিতে পতাকা ওঠা স্বাভাবিক। আক্রমণের শেষ দেখতে সহকারী অপেক্ষা করতে পারেন।'],
 ['VAR can check offside before a goal.','গোলের আগের অফসাইড VAR দেখতে পারে।']])}</div>
 <div><h2>${t(['When you are playing','নিজে খেলার সময়'])}</h2>${li([
 ['Attacking: stay level with the second-last defender and start your run as the pass is hit.','আক্রমণে: শেষ থেকে দ্বিতীয় ডিফেন্ডারের সমান লাইনে থাকুন, পাস দেওয়ার মুহূর্তে দৌড় শুরু করুন।'],
 ['Caught offside? Leave the ball and keep out of your opponents’ way.','অফসাইডে পড়ে গেলে বল ছেড়ে দিন, প্রতিপক্ষের পথ থেকে সরে থাকুন।'],
 ['Defending: move up together. One defender left behind can keep everyone onside.','রক্ষণে: একসঙ্গে এগোন। একজন পেছনে থাকলে সবাই অনসাইড হয়ে যেতে পারে।'],
 ['Everyone: play until you hear the whistle.','সবার জন্য: বাঁশি না বাজা পর্যন্ত খেলুন।']])}</div></section>
 <section class="band"><h2>${t(['Details people argue about','যেসব নিয়ে তর্ক হয়'])}</h2><div class="list dt">${DET.map(d=>`<details><summary>${t(d[0])}</summary><p>${t(d[1])}</p></details>`).join('')}</div><p class="src"><a href="${IF}offside/">${t(['Read the official wording of Law 11','আইন ১১-এর অফিসিয়াল ভাষা পড়ুন (ইংরেজি)'])}</a></p></section>`;
 bindSim();$('#play').onclick=play;drawSim()}
/* ---------- Supabase ---------- */
const DB=(()=>{
 if(!SUPABASE_URL||!SUPABASE_KEY)return null;
 const ready=new Promise((ok,no)=>{const e=document.createElement('script');e.src='vendor/supabase-2.120.0.js';e.onload=()=>ok(supabase.createClient(SUPABASE_URL,SUPABASE_KEY));e.onerror=()=>no(Error('Supabase library did not load'));document.head.append(e)});
 ready.catch(()=>{});
 const must=({data,error})=>{if(error)throw error;return data};
 const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const two=(o,k)=>[esc(o[k+'_en']),esc(o[k+'_bn'])],pts=a=>a.map(p=>p.map(Number));
 const pic=o=>({us:pts(o.us),them:pts(o.them),path:pts(o.path)});
 async function content(){
  const c=await ready,all=(t,cols)=>c.from(t).select(cols).order('sort_order').then(must);
  const [g,l,m,n,x,f,q]=await Promise.all([all('law_groups','*'),all('laws','*,law_facts(*)'),all('match_moments','*,match_moment_reasons(*),match_moment_laws(*)'),all('season_changes','*'),all('offside_examples','*'),all('offside_faqs','*'),all('quiz_questions','*')]);
  if(![g,l,m,n,x,f,q].every(a=>a.length))throw Error('Some content is missing from the database');
  const by=(a,b)=>a.sort_order-b.sort_order,facts=a=>a.sort(by).map(r=>two(r,'text'));
  const ex=b=>x.filter(e=>e.is_offence===b).map(e=>({t:two(e,'title'),p:two(e,'text'),...pic(e.scene)}));
  return{
   LAW:Object.fromEntries(l.map(r=>[r.slug,{n:r.law_number??'VAR',u:esc(r.official_slug),t:two(r,'title'),k:r.keywords,f:facts(r.law_facts)}])),
   GROUPS:g.map(r=>[two(r,'title'),l.filter(w=>w.group_id===r.id).map(w=>w.slug).join(' ')]),
   Q:m.map(r=>({t:two(r,'title'),k:r.keywords,f:facts(r.match_moment_reasons),r:r.match_moment_laws.sort(by).map(w=>w.law_slug)})),
   NEW:n.map(r=>[r.figure,two(r,'unit'),two(r,'text')]),IN:ex(true),OUT:ex(false),
   QUIZ:q.map(r=>({id:r.slug,line:+r.show_line,off:+r.is_offside,t:two(r,'question'),a:two(r,'explanation'),...pic(r.scene)})),
   DET:f.map(r=>[two(r,'question'),two(r,'answer')])}}
 /* Visitors need no account: the first save creates a private anonymous one on their device. */
 let who=null;
 const visitor=()=>who??=(async()=>{const c=await ready,{session}=must(await c.auth.getSession());return session?session.user:must(await c.auth.signInAnonymously()).user})().catch(e=>{who=null;throw e});
 /* Answers and the language choice wait on this device until Supabase has them, so a lost connection loses nothing. */
 const BOX='offside-outbox',made=new Set;
 let box=[],busy=false,wait=15e3,timer=0;
 try{const b=JSON.parse(localStorage.getItem(BOX));if(Array.isArray(b))box=b}catch{}
 const keep=()=>{try{localStorage.setItem(BOX,JSON.stringify(box))}catch{}};
 const once=({error})=>{if(error&&error.code!=='23505')throw error}; // 23505: already saved
 const send={
  language:async(c,u,j)=>must(await c.from('visitor_settings').upsert({user_id:u.id,language:j.v})),
  answer:async(c,u,j)=>{
   if(!made.has(j.a)){once(await c.from('quiz_attempts').insert({id:j.a}));made.add(j.a)}
   once(await c.from('quiz_answers').insert({attempt_id:j.a,question_slug:j.q,called_offside:j.off}))}};
 async function flush(){
  if(busy||!box.length)return;busy=true;clearTimeout(timer);let renewed=false;
  try{
   while(box.length){
    const j=box[0];
    try{const u=await visitor();await send[j.k]?.(await ready,u,j)}
    catch(e){
     /* the visitor was deleted on the server: start again as a new one */
     if(e.code==='23503'&&!renewed){renewed=true;who=null;made.clear();await(await ready).auth.signOut({scope:'local'});continue}
     if(!/^(22|23|42)/.test(e.code||''))throw e;
     console.warn('The database refused this item:',e.message)}
    if(box[0]===j)box.shift();keep()}
   wait=15e3}
  catch(e){console.warn('Saved on this device, will send later:',e.message);timer=setTimeout(flush,wait);wait=Math.min(wait*2,6e5)}
  busy=false}
 const save=j=>{box.push(j);if(box.length>300)box.shift();keep();flush()};
 addEventListener('online',flush);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')flush()});
 setTimeout(flush,1500);
 let attempt=null;
 /* Runs a change of account while no saving is under way, then saves whatever is waiting to the new one. */
 const idle=async()=>{while(busy)await new Promise(r=>setTimeout(r,60))};
 async function hold(run){
  await idle();
  busy=true;clearTimeout(timer);
  try{return await run(await ready)}finally{busy=false;flush()}}
 return{content,client:()=>ready,
  /* Without an account, a visitor may already have answers. A new account keeps them, because it is the same visitor. */
  signup:(email,password,data,emailRedirectTo)=>hold(async c=>{
   const{session}=must(await c.auth.getSession());
   if(session?.user.is_anonymous){
    const{user}=must(await c.auth.updateUser({email,password,data},{emailRedirectTo}));
    if(user.is_anonymous)return{done:false};
    const r=must(await c.auth.refreshSession());who=null;return{done:true,user:r.user}}
   const r=must(await c.auth.signUp({email,password,options:{data,emailRedirectTo}}));who=null;return{done:!!r.session,user:r.user}}),
  /* Logging in to an existing account copies those answers over, then deletes the visitor they came from. */
  login:(email,password)=>hold(async c=>{
   const{session:old}=must(await c.auth.getSession()),guest=old?.user.is_anonymous;
   const had=guest?must(await c.from('quiz_answers').select('attempt_id,question_slug,called_offside').order('answered_at')):[];
   const{user}=must(await c.auth.signInWithPassword({email,password}));
   const ids={},fresh=a=>ids[a]??=crypto.randomUUID();
   box=[...had.map(r=>({k:'answer',a:fresh(r.attempt_id),q:r.question_slug,off:r.called_offside})),...box.map(j=>j.a?{...j,a:fresh(j.a)}:j)];keep();
   if(attempt)attempt=fresh(attempt);who=null;made.clear();
   if(guest)supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'offside-old'},global:{headers:{Authorization:'Bearer '+old.access_token}}}).rpc('delete_my_data').then(({error})=>error&&console.warn('Old visitor not deleted:',error.message));
   return user}),
  async logout(){flush();return hold(async c=>{await c.auth.signOut({scope:'local'});who=null;attempt=null;made.clear()})},
  async score(){
   flush();await idle();const r=must(await(await ready).from('quiz_scores').select('answered,correct'));
   return{answered:r.reduce((n,x)=>n+x.answered,0),correct:r.reduce((n,x)=>n+x.correct,0)}},
  language:v=>save({k:'language',v}),
  newAttempt(){attempt=null},
  answer(q,off){save({k:'answer',a:attempt??=crypto.randomUUID(),q,off})},
  async forget(){
   const c=await ready,{session}=must(await c.auth.getSession());
   if(session){must(await c.rpc('delete_my_data'));await c.auth.signOut({scope:'local'})}
   box=[];keep();who=null;attempt=null;made.clear()}}
})();
let fresh=null;
function useFresh(){if(!fresh||ans.length)return;({LAW,GROUPS,Q,NEW,IN,OUT,QUIZ,DET}=fresh);fresh=null;IDX=buildIndex()}
/* ---------- shell ---------- */
const Seven=SevenWins({$,t,num,panel,toast,pitch:stripes(68,105,10)+full});
const Account=OffsideAccount({$,t,num,panel,toast,DB,render:top=>render(top),forget:()=>DO.forget()});
const PAGES={home:[home,['Home','হোম'],'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M12 5v14M3 9.5h3v5H3M21 9.5h-3v5h3"/><circle cx="12" cy="12" r="2.2"/>'],
rules:[rules,['Rules','নিয়ম'],'<path d="M12 6.5C10 5 7 4.5 3 4.8V18c4-.3 7 .2 9 1.7 2-1.5 5-2 9-1.7V4.8c-4-.3-7 .2-9 1.7zM12 6.5v13.2"/>'],
offside:[offside,['Offside 01','অফসাইড ০১'],'<path d="M6 3v18M6 4h13v9H6M12.5 4v9M6 8.5h13"/>'],
referee:[referee,['Quiz','কুইজ'],'<circle cx="9" cy="14" r="5.5"/><circle cx="9" cy="14" r="1.5"/><path d="M9 8.5h12v4h-6.7M12 5.5V3M8 5.5L7 3.5"/>'],
game:[Seven.page,['Game','খেলা'],'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.5H3.8c0 3.4 1.3 5 3.6 5.3M17 5.5h3.2c0 3.4-1.3 5-3.6 5.3M12 14v3.5M8 20h8M9.5 17.5h5"/>'],
news:[news,['New','নতুন'],'<rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4M12 12.5v5M9.5 15h5"/>'],
/* no icon: these open from the account button, not the menu */
login:[Account.login],signup:[Account.signup],password:[Account.password],account:[Account.account]};
const page=()=>{const p=location.hash.slice(1);return Object.hasOwn(PAGES,p)?p:'home'};
function render(top){
 reset();useFresh();document.documentElement.lang=L?'bn':'en';
 $('#brand').innerHTML=`<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M3 2v24" stroke="#fff5ef" stroke-width="2.4" stroke-linecap="round"/><path d="M4 3h9v7H4zM13 10h9v7h-9z" fill="#d42a20"/><path d="M13 3h9v7h-9zM4 10h9v7H4z" fill="#f9c83a"/></svg>${t(['Offside','অফসাইড'])}`;
 $('#lang-en').setAttribute('aria-pressed',!L);$('#lang-bn').setAttribute('aria-pressed',!!L);
 $('#foot').innerHTML=`<p>${t(['A plain-language guide with original drawings, based on the Laws of the Game 2026/27. It is not an official publication. In a match, the official text and the referee decide.','ফুটবলের আইন ২০২৬/২৭ অবলম্বনে সহজ ভাষার গাইড, ছবিগুলো নিজস্ব। এটি অফিসিয়াল প্রকাশনা নয়। ম্যাচে অফিসিয়াল নিয়ম ও রেফারির সিদ্ধান্তই চলবে।'])}</p><p><a href="https://www.theifab.com/documents">${t(['Official rule books, this season and past years (IFAB)','অফিসিয়াল নিয়মের বই, এই মৌসুম ও আগের বছরগুলো (IFAB)'])}</a></p><div class="links"><a href="privacy.html">${t(['Privacy','গোপনীয়তা'])}</a><button data-do="forget">${t(['Delete my saved data','আমার সংরক্ষিত তথ্য মুছুন'])}</button></div>`;
 $('#nav').setAttribute('aria-label',t(['Main menu','মূল মেনু']));
 $('#nav').innerHTML=Object.entries(PAGES).filter(([,p])=>p[2]).map(([k,p])=>`<a href="#${k}"${k===page()?' aria-current="page"':''}><i><svg viewBox="0 0 24 24" aria-hidden="true">${p[2]}</svg></i>${t(p[1])}</a>`).join('');
 Account.button();$('#foot').hidden=page()!=='home';
 PAGES[page()][0]();{const h=$('#app h1');h.tabIndex=-1;$('#where').textContent=h.textContent;document.title=page()==='home'?t(['Offside: football rules made simple','অফসাইড: সহজ ভাষায় ফুটবলের নিয়ম']):h.textContent+' | '+t(['Offside','অফসাইড']);if(top)h.focus({preventScroll:true})}past();
 if(top){scrollTo(0,0);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$('#app').animate({opacity:[0,1]},160)}}
/* once the page title scrolls away, the app bar shows it */
function past(){$('.top').classList.toggle('past',page()!=='home'&&$('#app h1').getBoundingClientRect().bottom<$('.top').offsetHeight)}
addEventListener('scroll',past,{passive:true});
addEventListener('hashchange',()=>{$('#dlg').open&&$('#dlg').close();render(1)});
for(const [i,k] of['en','bn'].entries())$('#lang-'+k).onclick=()=>{const s=$('#find')?.value,y=scrollY;L=i;try{localStorage.setItem('rules-lang',k)}catch{}DB?.language(k);render();if(s&&$('#find')){$('#find').value=s;search()}scrollTo(0,y)};
$('#brand').onclick=()=>{location.hash='';scrollTo(0,0)};
$('#dlg').addEventListener('click',e=>{if(e.target===$('#dlg'))$('#dlg').close()});
/* pull the sheet down by its top edge to close it */
{const d=$('#dlg');let y0=null,y=0;
d.addEventListener('pointerdown',e=>{if(e.target.closest('.bar')&&!e.target.closest('button')&&innerWidth<700){y0=e.clientY;y=0;d.setPointerCapture(e.pointerId);d.classList.add('held')}});
d.addEventListener('pointermove',e=>{if(y0!==null){y=Math.max(0,e.clientY-y0);d.style.setProperty('--y',y+'px')}});
for(const n of['pointerup','pointercancel'])d.addEventListener(n,()=>{if(y0===null)return;y0=null;d.classList.remove('held');d.style.removeProperty('--y');if(y>90&&n==='pointerup')d.close()})}
/* tapping the tab you are on goes back to the top, as in a phone app */
$('#nav').addEventListener('click',e=>{if(e.target.closest('[aria-current]')){e.preventDefault();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.law==='offside')location.hash='offside';else if(d.law)sheet(LAW[d.law],1);
 else if(d.q)sheet(Q[d.q]);
 else if(d.pre){reset();load(d.pre);src='pass';drawSim()}
 else if(d.src){reset();src=d.src;drawSim()}
 else if(d.go){reset();go=+d.go;drawSim()}
 else if(d.do)DO[d.do]();
 else if(d.quiz){if(d.quiz==='next')qi++;else if(d.quiz==='again'){qi=0;ans=[];DB?.newAttempt();useFresh()}else{ans[qi]=+d.quiz;Account.fresh();DB?.answer(QUIZ[qi].id,!!ans[qi])}quiz();$('#quiz button')?.focus({preventScroll:true});if(ans[qi]===undefined)scrollTo(0,0);else $('#quiz .btn').scrollIntoView({block:'nearest'})}});
/* ---------- install, offline and updates ---------- */
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let ask=null;
function installCard(){
 const e=$('#install');if(!e)return;e.hidden=installed()||!(ask||iOS);
 e.innerHTML=e.hidden?'':`<div class="get"><img src="icon-192.png" width="56" height="56" alt=""><div><h2>${t(['Keep Offside on your phone','অফসাইড আপনার ফোনে রাখুন'])}</h2><p>${t(['Opens full screen and works without internet.','পুরো পর্দায় খোলে, ইন্টারনেট ছাড়াও চলে।'])}</p></div><button class="btn" data-do="install">${t(['Install the app','অ্যাপ ইনস্টল করুন'])}</button></div>`}
let bye=0;
function toast(text,act,run){
 const e=$('#toast');clearTimeout(bye);e.innerHTML=`<span>${t(text)}</span>${act?`<button>${t(act)}</button>`:''}`;e.hidden=false;
 if(act)e.querySelector('button').onclick=()=>{e.hidden=true;run()};else bye=setTimeout(()=>e.hidden=true,5000)}
const DO={
 async install(){
  if(ask){const a=ask;ask=null;await a.prompt();return installCard()}
  panel(t(['iPhone and iPad','আইফোন ও আইপ্যাড']),t(['Add Offside to your Home Screen','হোম স্ক্রিনে অফসাইড যোগ করুন']),`<ol class="how">${[
   ['Open this page in Safari.','এই পাতা Safari-তে খুলুন।'],
   ['Tap the Share button. If you do not see it, tap the three dots first.','Share বোতামে ট্যাপ করুন। না দেখলে আগে তিন ডটে ট্যাপ করুন।'],
   ['Choose Add to Home Screen, then tap Add.','Add to Home Screen বেছে নিন, তারপর Add-এ ট্যাপ করুন।']].map(s=>`<li><span>${t(s)}</span></li>`).join('')}</ol>`)},
 forget(){panel(t(['Privacy','গোপনীয়তা']),t(Account.in()?['Delete your account?','আপনার অ্যাকাউন্ট মুছবেন?']:['Delete your saved data?','আপনার সংরক্ষিত তথ্য মুছবেন?']),`<p>${t(Account.in()?['This permanently deletes your account, email, shirt, quiz answers and scores from our database, and your game from this device. It cannot be undone.','এতে আমাদের ডেটাবেস থেকে আপনার অ্যাকাউন্ট, ইমেইল, জার্সি, কুইজের উত্তর ও স্কোর, আর এই ডিভাইস থেকে আপনার খেলা চিরতরে মুছে যাবে। এটি আর ফেরানো যাবে না।']:['This permanently deletes your quiz answers, scores and saved language from our database, and your game from this device. It cannot be undone.','এতে আমাদের ডেটাবেস থেকে আপনার কুইজের উত্তর, স্কোর ও সংরক্ষিত ভাষা, আর এই ডিভাইস থেকে আপনার খেলা চিরতরে মুছে যাবে। এটি আর ফেরানো যাবে না।'])}</p><button class="btn" data-do="forgetNow">${t(Account.in()?['Delete my account','আমার অ্যাকাউন্ট মুছুন']:['Delete my data','আমার তথ্য মুছুন'])}</button>`)},
 async forgetNow(){
  try{if(!DB)throw Error('No database');await DB.forget();Seven.forget();qi=0;ans=[];$('#dlg').close();Account.forget();toast(['Your saved data is deleted.','আপনার সংরক্ষিত তথ্য মুছে গেছে।'])}
  catch(e){console.warn(e.message);$('#dlg').close();toast(['Could not delete it. Check your internet and try again.','মোছা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'])}}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;installCard()});
addEventListener('appinstalled',()=>{ask=null;installCard()});
addEventListener('offline',()=>toast(['You are offline. The rules, quiz and game still work.','আপনি অফলাইনে আছেন। নিয়ম, কুইজ ও খেলা চলবে।']));
if('serviceWorker'in navigator){
 const sw=navigator.serviceWorker;let had=!!sw.controller;
 sw.addEventListener('controllerchange',()=>{if(had)location.reload();had=true});
 sw.register('sw.js').then(r=>{
  const offer=()=>{if(r.waiting&&sw.controller)toast(['A new version is ready.','নতুন সংস্করণ এসেছে।'],['Update','আপডেট'],()=>r.waiting?.postMessage('update'))};
  offer();r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')offer()})});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update().catch(()=>{})})
 }).catch(e=>console.warn('Offline mode is not available:',e.message))}
render();
/* New content shows at once on an untouched list page, otherwise at the next page change. */
DB?.content().then(d=>{try{localStorage.setItem('rules-content',JSON.stringify({v:1,...d}))}catch{}fresh=d;if(['home','rules','news'].includes(page())&&!$('#find')?.value&&!$('#dlg').open&&!$('#app').contains(document.activeElement)){const y=scrollY;render();scrollTo(0,y)}}).catch(e=>console.warn('Using the built-in rules:',e.message));
}
