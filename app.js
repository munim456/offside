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
{"t":["Why was the penalty taken again?","পেনাল্টি আবার নেওয়া হলো কেন?"],"k":"retake retaken","f":[["The goalkeeper left the line too early and saved it.","গোলরক্ষক আগেই লাইন ছেড়ে এগিয়ে এসে বল ঠেকিয়েছে।"],["The kicker's team-mate ran in too early and clearly put the goalkeeper off, and the ball went in.","কিকারের সতীর্থ আগেই ঢুকে স্পষ্টভাবে গোলরক্ষকের অসুবিধা করেছে, আর বল জালে গেছে।"],["The kicker accidentally touched the ball twice as they kicked, and it went in.","কিকের সময় ভুল করে দুবার স্পর্শ হয়েছে এবং বল জালে গেছে।"]],"r":["penalty"]},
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
{"id":"ahead-of-everyone","lv":0,"line":1,"off":1,"t":["A long pass goes to an attacker who is already behind every defender. Only the goalkeeper is in front of them.","লম্বা পাস যায় এমন আক্রমণকারীর কাছে, যে আগে থেকেই সব ডিফেন্ডারের পেছনে। তার সামনে শুধু গোলরক্ষক।"],"a":["There must be two opponents level with them or closer to the goal line. Here there is only one.","আক্রমণকারীর সমান লাইনে বা গোললাইনের আরও কাছে অন্তত দুজন প্রতিপক্ষ থাকতে হয়। এখানে আছে মাত্র একজন।"],"us":[[40,10],[24,33]],"them":[[34,3],[28,18],[48,20]],"path":[[25,30.6],[41,7.5]]},
{"id":"level-at-pass","lv":0,"line":1,"off":0,"t":["The attacker is exactly level with the second-last defender when the pass is played, then runs through and scores.","পাস দেওয়ার মুহূর্তে আক্রমণকারী শেষ থেকে দ্বিতীয় ডিফেন্ডারের ঠিক সমান লাইনে, তারপর দৌড়ে গিয়ে গোল করে।"],"a":["Level is onside. What counts is the moment of the pass, not where they finish.","সমান লাইনে থাকলে অনসাইড। কোথায় গিয়ে থামল তা নয়, পাসের মুহূর্তটাই আসল।"],"us":[[39,20],[18,36]],"them":[[34,3],[28,20],[50,24]],"path":[[19,33.6],[40,8]]},
{"id":"two-defenders-behind","lv":0,"line":1,"off":0,"t":["The attacker gets a forward pass. The goalkeeper and two defenders are all closer to the goal line.","আক্রমণকারী সামনে পাস পায়। গোলরক্ষক ও দুজন ডিফেন্ডার, সবাই গোললাইনের আরও কাছে।"],"a":["At least two opponents are closer to the goal line, so the attacker is onside.","অন্তত দুজন প্রতিপক্ষ গোললাইনের আরও কাছে আছে, তাই আক্রমণকারী অনসাইড।"],"us":[[38,24],[20,38]],"them":[[34,3],[30,14],[47,16]],"path":[[21,35.6],[40,19]]},
{"id":"free-kick-cross","lv":0,"line":1,"off":1,"t":["A free kick is crossed in. When it is kicked, the attacker is already past the line of defenders. They head the ball.","ফ্রি কিক থেকে বল উড়ে আসে। কিকের মুহূর্তে আক্রমণকারী আগেই ডিফেন্ডারদের লাইন পেরিয়ে গেছে। সে হেড করে।"],"a":["You can be offside from a free kick. Only a throw-in, goal kick or corner is different.","ফ্রি কিক থেকে অফসাইড হয়। শুধু থ্রো-ইন, গোল কিক ও কর্নারের বেলায় নিয়ম আলাদা।"],"us":[[42,9],[12,27]],"them":[[34,3],[30,16],[38,16],[48,16]],"path":[[13,24.8],[42,7]]},
{"id":"straight-from-throw-in","lv":0,"line":0,"off":0,"t":["A throw-in goes directly to an attacker standing behind every defender.","থ্রো-ইন সরাসরি যায় সব ডিফেন্ডারের পেছনে দাঁড়ানো আক্রমণকারীর কাছে।"],"a":["There is no offside offence directly from a throw-in, goal kick or corner.","থ্রো-ইন, গোল কিক বা কর্নার থেকে সরাসরি বল পেলে অফসাইড নেই।"],"us":[[20,9],[-0.3,24]],"them":[[34,3],[30,18],[46,20]],"path":[[1,22],[18.4,10.4]]},
{"id":"two-against-keeper","lv":0,"line":1,"off":1,"t":["Two attackers run at the goalkeeper with every defender left behind. The one with the ball passes forward to the other.","দুই আক্রমণকারী গোলরক্ষকের দিকে ছুটছে, সব ডিফেন্ডার পেছনে পড়ে গেছে। যার পায়ে বল, সে সামনে থাকা সতীর্থকে পাস দেয়।"],"a":["The team-mate was ahead of the ball with only the goalkeeper in front. Staying behind the ball would have been fine.","সতীর্থ বলের সামনে ছিল, আর তার সামনে ছিল শুধু গোলরক্ষক। বলের পেছনে থাকলে সমস্যা হতো না।"],"us":[[42,12],[27,20]],"them":[[34,4],[24,33],[46,36]],"path":[[28,18],[41,9]]},
{"id":"straight-from-corner","lv":0,"line":0,"off":0,"t":["A corner goes directly to an attacker standing right in front of the goalkeeper, past all the other defenders. They score.","কর্নার থেকে বল সরাসরি যায় গোলরক্ষকের ঠিক সামনে দাঁড়ানো আক্রমণকারীর কাছে, বাকি সব ডিফেন্ডারের পেছনে। সে গোল করে।"],"a":["There is no offside offence when the ball comes directly from a corner.","কর্নার থেকে সরাসরি বল পেলে অফসাইডের অপরাধ হয় না।"],"us":[[31,4],[-0.2,-1.6]],"them":[[34,1.5],[27,8],[42,10]],"path":[[0.7,0.7],[32.5,3]]},
{"id":"behind-the-ball","lv":1,"line":1,"off":0,"t":["The winger reaches the goal line and passes back. The attacker has only the keeper in front, but is behind the ball.","উইঙ্গার গোললাইনের কাছে গিয়ে পেছনে পাস দেয়। আক্রমণকারীর সামনে শুধু গোলরক্ষক, তবে সে বলের পেছনে।"],"a":["You must be ahead of the ball to be in an offside position.","অফসাইড অবস্থানে থাকতে হলে বলেরও সামনে থাকতে হয়।"],"us":[[36,9],[53,4.6]],"them":[[37,2],[24,16],[46,17]],"path":[[51,3.4],[38.6,8]]},
{"id":"comes-back-for-ball","lv":1,"line":1,"off":1,"t":["The attacker is past the defenders when the pass is played. They run back and receive the ball in front of the defenders.","পাস দেওয়ার মুহূর্তে আক্রমণকারী ডিফেন্ডারদের পেছনে। তারপর সে ফিরে এসে ডিফেন্ডারদের সামনে বল ধরে।"],"a":["They were in an offside position at the moment of the pass. Coming back afterwards does not change that.","পাসের মুহূর্তে সে অফসাইড অবস্থানে ছিল। পরে ফিরে এলেও তা বদলায় না।"],"us":[[36,11],[22,38]],"them":[[34,3],[27,19],[48,20]],"path":[[23,35.6],[34,23]]},
{"id":"starts-in-own-half","lv":1,"line":1,"off":0,"t":["All the defenders except the goalkeeper have moved past the halfway line. The attacker is still in their own half when the pass is played, then runs clear.","গোলরক্ষক ছাড়া সব ডিফেন্ডার মাঝরেখা পেরিয়ে এগিয়ে এসেছে। পাসের মুহূর্তে আক্রমণকারী তখনো নিজের অর্ধে, তারপর একা দৌড়ে বেরিয়ে যায়।"],"a":["Nobody can be in an offside position in their own half.","নিজের অর্ধে থাকলে কেউ অফসাইড অবস্থানে থাকে না।"],"us":[[40,55],[22,64]],"them":[[34,6],[28,58],[50,59]],"path":[[23,61.6],[42,34]]},
{"id":"blocks-keeper-view","lv":1,"line":1,"off":1,"t":["A team-mate shoots. The marked attacker never touches the ball, but stands right in the goalkeeper's line of sight.","সতীর্থ শট নেয়। চিহ্নিত আক্রমণকারী বল ছোঁয় না, কিন্তু ঠিক গোলরক্ষকের দৃষ্টির সামনে দাঁড়িয়ে।"],"a":["Clearly blocking an opponent’s view of the ball is getting involved. Indirect free kick.","প্রতিপক্ষের দৃষ্টি স্পষ্টভাবে আড়াল করা মানেই খেলায় জড়ানো। পরোক্ষ ফ্রি কিক।"],"us":[[34,8],[36,32]],"them":[[33.6,2.5],[20,17],[50,17]],"path":[[36,29.6],[36.9,1]]},
{"id":"straight-from-goal-kick","lv":1,"line":0,"off":0,"t":["A long goal kick flies over everyone to an attacker standing behind the whole defence. They score.","লম্বা গোল কিক সবার মাথার ওপর দিয়ে যায় পুরো রক্ষণের পেছনে দাঁড়ানো আক্রমণকারীর কাছে। সে গোল করে।"],"a":["There is no offside offence directly from a goal kick, however far forward the player is.","গোল কিক থেকে সরাসরি বল পেলে অফসাইড নেই, খেলোয়াড় যত সামনেই থাকুক।"],"us":[[30,13]],"them":[[34,3],[22,24],[44,26]],"path":[[31,43],[30.5,15.5]]},
{"id":"keeper-save-rebound","lv":1,"line":1,"off":1,"t":["The goalkeeper saves a shot and the ball drops to the marked attacker, who was past the defenders when the shot was taken. They score.","গোলরক্ষক শট ঠেকায়, বল পড়ে চিহ্নিত আক্রমণকারীর সামনে। শটের মুহূর্তে সে ডিফেন্ডারদের পেছনে ছিল। সে গোল করে।"],"a":["A save does not reset offside. They gained an advantage from the position they were in when the shot was taken.","সেভ হলে অফসাইডের হিসাব নতুন করে শুরু হয় না। শটের মুহূর্তের অবস্থান থেকেই সে সুবিধা পেয়েছে।"],"us":[[43,8],[28,30]],"them":[[34,2],[24,17],[50,18]],"path":[[28.6,27.6],[34.6,2.2],[42,6.4]]},
{"id":"leaves-it-to-teammate","lv":1,"line":1,"off":0,"t":["The marked attacker is in an offside position but stands still, far from the ball and every opponent. An onside team-mate runs on to the pass.","চিহ্নিত আক্রমণকারী অফসাইড অবস্থানে, কিন্তু বল ও সব প্রতিপক্ষ থেকে দূরে স্থির দাঁড়িয়ে। অনসাইডে থাকা এক সতীর্থ দৌড়ে পাসটি ধরে।"],"a":["Being in an offside position is not an offence. The marked attacker did not get involved.","অফসাইড অবস্থানে থাকা নিজে অপরাধ নয়। চিহ্নিত আক্রমণকারী খেলায় জড়ায়নি।"],"us":[[47,10],[24,36],[19,21]],"them":[[34,3],[31,18],[52,19]],"path":[[25,33.6],[22,9]],"run":2},
{"id":"keeper-came-forward","lv":1,"line":1,"off":1,"t":["The goalkeeper has run far out of the goal. One defender stands near the goal line. The attacker is between that defender and everyone else when the pass is played.","গোলরক্ষক গোল ছেড়ে অনেকটা এগিয়ে এসেছে। গোললাইনের কাছে একজন ডিফেন্ডার। পাসের মুহূর্তে আক্রমণকারী সেই ডিফেন্ডার ও বাকি সবার মাঝখানে।"],"a":["You count any two opponents, not only the goalkeeper. Here just one was closer to the goal line.","যেকোনো দুজন প্রতিপক্ষ ধরা হয়, গোলরক্ষককেই থাকতে হবে তা নয়। এখানে গোললাইনের আরও কাছে ছিল মাত্র একজন।"],"us":[[36,12],[20,34]],"them":[[30,26],[42,4],[50,22]],"path":[[21,31.6],[35,8.5]]},
{"id":"square-pass","lv":1,"line":1,"off":0,"t":["Two attackers are past all the defenders. The one with the ball passes straight across to a team-mate who is level with the ball.","দুই আক্রমণকারী সব ডিফেন্ডারকে পেরিয়ে গেছে। যার পায়ে বল, সে সোজা পাশে পাস দেয়। সতীর্থ তখন বলের সমান লাইনে।"],"a":["To be in an offside position you must be ahead of the ball. Level with the ball is fine.","অফসাইড অবস্থানে থাকতে হলে বলের সামনে থাকতে হয়। বলের সমান লাইনে থাকলে সমস্যা নেই।"],"us":[[42,10.6],[25,12.4]],"them":[[34,3],[22,19],[46,21]],"path":[[26,10],[41,10.4]]},
{"id":"rebound-off-post","lv":1,"line":1,"off":1,"t":["A shot hits the post and comes back to an attacker who was ahead of the defenders when the shot was taken. They score.","শট পোস্টে লেগে ফিরে আসে এমন আক্রমণকারীর কাছে, যে শটের মুহূর্তে ডিফেন্ডারদের পেছনে ছিল। সে গোল করে।"],"a":["They gained an advantage from being offside when the team-mate shot. The post does not reset it.","সতীর্থের শটের সময় অফসাইডে থেকে সে সুবিধা পেয়েছে। পোস্টে লাগলে নতুন করে হিসাব শুরু হয় না।"],"us":[[45,8],[29,32]],"them":[[33,2.5],[22,18],[52,17]],"path":[[29.4,29.6],[37.8,0.4],[43.6,6.4]]},
{"id":"only-arm-ahead","lv":2,"line":1,"off":0,"t":["When the pass is played, the attacker’s body, head and feet are level with the second-last defender. Only an outstretched arm is past the line.","পাসের মুহূর্তে আক্রমণকারীর শরীর, মাথা ও পা শেষ থেকে দ্বিতীয় ডিফেন্ডারের সমান লাইনে। শুধু বাড়ানো একটি হাত লাইনের ওপারে।"],"a":["Hands and arms do not count for offside.","অফসাইডের হিসাবে হাত ও বাহু ধরা হয় না।"],"us":[[40,18],[20,35]],"them":[[34,3],[29,18],[50,22]],"path":[[21,32.6],[42,8]]},
{"id":"deflection-off-defender","lv":2,"line":1,"off":1,"t":["A pass hits a defender who has no time to react. The ball bounces to an attacker who was in an offside position when the pass was played.","পাস গিয়ে লাগে এক ডিফেন্ডারের গায়ে, তার কিছু করার সময় ছিল না। বল ছিটকে যায় এমন আক্রমণকারীর কাছে, যে পাসের মুহূর্তে অফসাইড অবস্থানে ছিল।"],"a":["The ball only hit the defender. A deflection is not a deliberate play, so the offside still stands.","বল শুধু ডিফেন্ডারের গায়ে লেগেছে। গায়ে লেগে দিক বদলানো ইচ্ছাকৃত খেলা নয়, তাই অফসাইড থেকেই যায়।"],"us":[[45,11],[18,34]],"them":[[34,3],[31,21],[51,23]],"path":[[19,31.6],[31,20],[44,9]]},
{"id":"defender-bad-pass","lv":2,"line":0,"off":0,"t":["A defender has time and full control of the ball. They try to pass it, but kick it straight to an attacker standing behind the defence.","ডিফেন্ডারের হাতে সময় আছে, বলও তার পুরো নিয়ন্ত্রণে। সে পাস দিতে গিয়ে ভুল করে বল দেয় রক্ষণের পেছনে দাঁড়ানো আক্রমণকারীর কাছে।"],"a":["The defender deliberately played the ball. A bad pass still counts, so the attacker may play it.","ডিফেন্ডার ইচ্ছা করে বল খেলেছে। পাস খারাপ হলেও তা ধরা হয়, তাই আক্রমণকারী বল খেলতে পারে।"],"us":[[24,11],[46,38]],"them":[[34,3],[40,23],[18,24]],"path":[[40.5,20.8],[25,12]]},
{"id":"leaning-over-halfway","lv":2,"line":1,"off":1,"t":["The attacker’s feet are in their own half, but they are leaning forward with their head past the halfway line. Only the goalkeeper is in front. The pass comes and they run on to it.","আক্রমণকারীর পা নিজের অর্ধে, কিন্তু সামনে ঝুঁকে থাকায় মাথা মাঝরেখার ওপারে। সামনে শুধু গোলরক্ষক। পাস আসে, সে দৌড়ে বল ধরে।"],"a":["Any part of the head, body or feet past the halfway line counts, not only the feet.","শুধু পা নয়, মাথা, শরীর বা পায়ের যেকোনো অংশ মাঝরেখা পেরোলেই তা ধরা হয়।"],"us":[[38,52.9],[22,66]],"them":[[34,8],[28,57],[48,59]],"path":[[23,63.6],[40,32]]},
{"id":"defender-off-the-pitch","lv":2,"line":1,"off":0,"t":["A defender steps over the goal line, off the pitch, to leave the attacker offside. Then the pass is played.","আক্রমণকারীকে অফসাইডে ফেলতে এক ডিফেন্ডার গোললাইন পেরিয়ে মাঠের বাইরে চলে যায়। এরপর পাস দেওয়া হয়।"],"a":["The defender is treated as being on the goal line. With the goalkeeper, that makes two opponents, so the attacker is onside.","ওই ডিফেন্ডারকে গোললাইনের ওপর ধরা হয়। গোলরক্ষকসহ দুজন প্রতিপক্ষ হলো, তাই আক্রমণকারী অনসাইড।"],"us":[[38,9],[18,33]],"them":[[34,3],[45,-0.6],[24,20]],"path":[[19,30.6],[39,7]]},
{"id":"corner-taker-gets-it-back","lv":2,"line":1,"off":1,"t":["A short corner is played to a team-mate, who passes it straight back. The corner taker is still by the corner flag, ahead of the ball and the defenders.","ছোট কর্নার যায় এক সতীর্থের কাছে, সে সঙ্গে সঙ্গে ফিরতি পাস দেয়। যে কর্নার নিয়েছিল সে তখনো কর্নার পতাকার কাছে, বল ও ডিফেন্ডারদের সামনে।"],"a":["The corner only protects the first pass. The return pass is a new one, and the taker was in an offside position.","কর্নারের ছাড় শুধু প্রথম পাসে। ফিরতি পাসটি নতুন পাস, আর কর্নার নেওয়া খেলোয়াড় তখন অফসাইড অবস্থানে ছিল।"],"us":[[1.5,1.4],[8,10]],"them":[[34,2],[24,7],[40,9],[13,6]],"path":[[7.4,7.6],[2.5,2.6]]},
{"id":"away-from-the-shot","lv":2,"line":1,"off":0,"t":["A team-mate shoots into the corner of the goal. The marked attacker is in an offside position, but well to the side, away from the goalkeeper’s view and the ball.","সতীর্থের শট গোলের কোণে ঢোকে। চিহ্নিত আক্রমণকারী অফসাইড অবস্থানে, কিন্তু অনেকটা পাশে, গোলরক্ষকের দৃষ্টি ও বল থেকে দূরে।"],"a":["They did not play the ball or affect any opponent. The goal counts.","সে বল খেলেনি, কোনো প্রতিপক্ষকেও প্রভাবিত করেনি। গোল বৈধ।"],"us":[[52,7],[26,29]],"them":[[33,2.5],[22,17],[46,18]],"path":[[26.6,26.6],[31,0.6]]},
{"id":"foot-ahead","lv":2,"line":1,"off":1,"t":["The attacker’s body is level with the second-last defender, but one foot is past the line when the pass is played. They reach the ball first.","আক্রমণকারীর শরীর শেষ থেকে দ্বিতীয় ডিফেন্ডারের সমান লাইনে, কিন্তু পাসের মুহূর্তে একটি পা লাইনের ওপারে। সে আগে বলের কাছে পৌঁছায়।"],"a":["Feet count. If any part of the head, body or feet is ahead, the player is in an offside position.","পা ধরা হয়। মাথা, শরীর বা পায়ের যেকোনো অংশ এগিয়ে থাকলেই খেলোয়াড় অফসাইড অবস্থানে।"],"us":[[30,17.2],[46,34]],"them":[[34,3],[38,18],[20,21]],"path":[[45,31.6],[28,8]]},
{"id":"first-contact","lv":2,"line":1,"off":0,"t":["The attacker is level when the passer first touches the ball to pass it. By the time the ball leaves the passer’s foot, they are a step past the line.","পাস দিতে পা যখন প্রথম বলে লাগে, আক্রমণকারী তখন সমান লাইনে। বল পা ছেড়ে যাওয়ার সময় সে লাইনের এক পা ওপারে।"],"a":["The first contact of the pass is what counts, and they were level then.","পাসের প্রথম স্পর্শের মুহূর্তটাই ধরা হয়। তখন সে সমান লাইনে ছিল।"],"us":[[28,17],[44,35]],"them":[[34,3],[22,17],[48,20]],"path":[[43,32.6],[30,8]]},
{"id":"flick-after-throw-in","lv":2,"line":1,"off":1,"t":["A throw-in reaches a team-mate, who flicks it on with one touch. It goes to the marked attacker, who is past all the defenders at that moment.","থ্রো-ইন থেকে বল পায় এক সতীর্থ, সে এক স্পর্শে বল সামনে বাড়িয়ে দেয়। বল যায় চিহ্নিত আক্রমণকারীর কাছে, যে তখন সব ডিফেন্ডারের পেছনে।"],"a":["The throw-in only protects the first player to receive it. The flick is a new pass, so offside applies again.","থ্রো-ইনের ছাড় শুধু প্রথম যে বল পায় তার জন্য। বাড়িয়ে দেওয়া বলটি নতুন পাস, তাই অফসাইডের নিয়ম আবার চালু হয়।"],"us":[[36,9],[-0.3,26],[14,19]],"them":[[34,3],[18,16],[44,17]],"path":[[1,24],[13.6,17.4],[36,7]]},
{"id":"standing-in-the-net","lv":2,"line":0,"off":0,"t":["The attacker has slid into the goal and stays still inside the net. A team-mate shoots and scores. The goalkeeper’s view and movement are not affected.","আক্রমণকারী পিছলে গোলের ভেতরে ঢুকে জালের মধ্যে স্থির হয়ে আছে। সতীর্থ শট নিয়ে গোল করে। গোলরক্ষকের দেখা বা নড়াচড়ায় কোনো বাধা হয়নি।"],"a":["A player who stays still inside the goal and does not affect an opponent commits no offence. The goal counts.","গোলের ভেতরে স্থির থেকে প্রতিপক্ষকে প্রভাবিত না করলে অপরাধ হয় না। গোল বৈধ।"],"us":[[32,-1.2],[40,24]],"them":[[35,2.5],[26,14],[46,16]],"path":[[39.4,21.6],[36.8,0.4]]},
{"id":"defender-saves-on-line","lv":2,"line":1,"off":1,"t":["The goalkeeper is beaten, but a defender on the goal line blocks the shot. The ball drops to an attacker who was closer to the goal line than the goalkeeper when the shot was taken.","গোলরক্ষক পরাস্ত, কিন্তু গোললাইনে দাঁড়ানো এক ডিফেন্ডার শট ঠেকায়। বল পড়ে এমন আক্রমণকারীর সামনে, যে শটের মুহূর্তে গোলরক্ষকের চেয়ে গোললাইনের কাছে ছিল।"],"a":["Stopping a ball that is going into the goal is a save, even by a defender. A save does not reset offside.","গোলে ঢুকতে যাওয়া বল ঠেকানো মানেই সেভ, ডিফেন্ডার ঠেকালেও। সেভ হলে অফসাইডের হিসাব নতুন করে শুরু হয় না।"],"us":[[25,3.6],[42,28]],"them":[[31,6],[36,1.2],[48,15]],"path":[[41.4,25.6],[36,1.7],[26.5,3.4]]},
{"id":"second-pass-cut-back","lv":2,"line":1,"off":0,"t":["The marked attacker was offside for the first pass but left it alone. A team-mate took it to the goal line and now passes back. The attacker is behind the ball.","প্রথম পাসের সময় চিহ্নিত আক্রমণকারী অফসাইডে ছিল, কিন্তু বল ছোঁয়নি। এক সতীর্থ বল নিয়ে গোললাইনের কাছে গিয়ে এবার পেছনে পাস দেয়। আক্রমণকারী তখন বলের পেছনে।"],"a":["Each pass is judged again. At the second pass they were behind the ball, so they are onside.","প্রতিটি পাসে নতুন করে হিসাব হয়। দ্বিতীয় পাসের সময় সে বলের পেছনে ছিল, তাই অনসাইড।"],"us":[[30,10],[13,5]],"them":[[32,2.4],[40,12],[24,15]],"path":[[15,3.6],[29,9]]},
{"id":"dummy-in-front-of-keeper","lv":2,"line":1,"off":1,"t":["The marked attacker is in an offside position. They swing at the shot right in front of the goalkeeper, miss it on purpose, and the ball goes in.","চিহ্নিত আক্রমণকারী অফসাইড অবস্থানে। ঠিক গোলরক্ষকের সামনে সে বলে পা চালানোর ভান করে, ইচ্ছা করেই ছোঁয় না, আর বল জালে ঢোকে।"],"a":["They never touched the ball, but the fake clearly affected the goalkeeper’s chance to save it. That is getting involved.","সে বল ছোঁয়নি, কিন্তু তার ভানে গোলরক্ষকের বল ঠেকানোর সুযোগ স্পষ্টভাবে নষ্ট হয়েছে। এটাই খেলায় জড়ানো।"],"us":[[33,11],[38,33]],"them":[[34,2.6],[25,18],[47,19]],"path":[[37.6,30.6],[33.4,10.4],[31.6,0.6]]},
{"id":"swings-beside-defender","lv":2,"line":1,"off":1,"t":["The marked attacker is in an offside position. They go for the ball right beside a defender and miss it, but the defender is put off and cannot clear it.","চিহ্নিত আক্রমণকারী অফসাইড অবস্থানে। এক ডিফেন্ডারের ঠিক পাশে সে বল খেলতে গিয়ে ছুঁতে পারে না, কিন্তু তাতে ডিফেন্ডার বাধা পেয়ে বল সরাতে পারে না।"],"a":["Clearly trying to play a ball that is close, when it affects an opponent, is an offside offence even without a touch.","কাছের বল খেলার স্পষ্ট চেষ্টায় প্রতিপক্ষ প্রভাবিত হলে, বল না ছুঁলেও অফসাইডের অপরাধ হয়।"],"us":[[37,10],[20,32]],"them":[[34,3],[40,13],[24,18]],"path":[[21,29.6],[39,8.4]]}],
"DET":[
[["Which body parts count?","শরীরের কোন অংশ ধরা হয়?"],["Any part of the head, body or feet. Hands and arms do not count, for attackers, defenders or goalkeepers. The arm ends at the bottom of the armpit.","মাথা, শরীর বা পায়ের যেকোনো অংশ। হাত ও বাহু ধরা হয় না, গোলরক্ষকেরও না। বাহুর সীমা বগলের নিচ পর্যন্ত।"]],
[["Does the goalkeeper have to be the last player?","গোলরক্ষককেই কি শেষ খেলোয়াড় হতে হবে?"],["No. Count any two opponents. If the keeper has come forward, two outfield defenders, or a defender and the keeper, can set the line.","না। যেকোনো দুজন প্রতিপক্ষ ধরা হয়। গোলরক্ষক এগিয়ে এলে লাইন ঠিক হতে পারে দুজন ডিফেন্ডার, কিংবা একজন ডিফেন্ডার ও গোলরক্ষক দিয়ে।"]],
[["When exactly is the moment of the pass?","পাসের মুহূর্ত ঠিক কোনটি?"],["The first contact with the ball. The one exception is a throw by the goalkeeper, where the last contact counts.","বলে প্রথম স্পর্শের মুহূর্ত। একমাত্র ব্যতিক্রম গোলরক্ষকের হাতে ছোড়া বল, সেখানে শেষ স্পর্শ ধরা হয়।"]],
[["What is a deliberate play by a defender?","ডিফেন্ডারের ইচ্ছাকৃত খেলা কাকে বলে?"],["The defender had control of what they were doing and could pass, keep or clear the ball, even if they got it wrong. A ball that simply hits them, or a last-second stretch, is usually a deflection.","ডিফেন্ডারের নিয়ন্ত্রণ ছিল এবং সে পাস দিতে, বল রাখতে বা সরাতে পারত, ভুল করলেও। বল শুধু গায়ে লাগলে বা শেষ মুহূর্তে পা বাড়ালে সেটি সাধারণত ডিফ্লেকশন।"]],
[["Can a defender step off the pitch to catch someone offside?","ডিফেন্ডার মাঠের বাইরে গিয়ে কাউকে অফসাইডে ফেলতে পারে?"],["No. They are treated as being on the line until play next stops, or until their team plays the ball out of its penalty area towards halfway. Leaving deliberately is a yellow card.","না। খেলা না থামা পর্যন্ত, বা তার দল বল মাঝমাঠের দিকে নিজেদের পেনাল্টি এরিয়ার বাইরে না পাঠানো পর্যন্ত, তাকে লাইনের ওপর ধরা হয়। ইচ্ছা করে বের হলে হলুদ কার্ড।"]],
[["Where is the free kick taken?","ফ্রি কিক কোথা থেকে হয়?"],["It is an indirect free kick from where the offence happened, meaning where the player got involved. That can even be in their own half.","যেখানে অপরাধ হয়েছে, অর্থাৎ যেখানে খেলোয়াড় খেলায় জড়িয়েছে, সেখান থেকে পরোক্ষ ফ্রি কিক। সেটি তার নিজের অর্ধেও হতে পারে।"]]]};
/* The last copy that came from Supabase, so the newest rules show at once and without internet. */
let BANK=QuizBank;
try{const c=JSON.parse(localStorage.getItem('rules-content'));if(c?.v===1&&c.QUIZ?.length&&c.QUIZ.every(q=>q.lv>=0)){({LAW,GROUPS,Q,NEW,IN,OUT,QUIZ,DET}=c);if(c.BANK?.length)BANK=c.BANK}}catch{}
/* the rules on the Home stadium: key, place in the tall picture (phones) and in the wide one (computers) as a share of its size, name, the big one.
   The order is the order of the 3D objects in art/pins.webp (tools/art/pins.py) */
const SPOTS=[['goal',[50,25.5],[17.2,52],['Goal','গোল']],['corner',[79,29.5],[24,30],['Corner','কর্নার']],['penalty',[50,38.5],[28.5,52],['Penalty','পেনাল্টি']],['offside',[21,36],[39.3,52],['Offside','অফসাইড'],1],['fouls',[20,49.5],[41,30],['Fouls','ফাউল']],['freekick',[79.5,42.5],[34,74],['Free kick','ফ্রি কিক']],['kickoff',[50,52],[50,52],['Kick-off','কিক-অফ']],['throwin',[18.5,63],[52,74],['Throw-in','থ্রো-ইন']],['players',[81,55.5],[56,30],['Substitutes','বদলি']],['referee',[50,65.5],[60.7,52],['Referee','রেফারি']],['inout',[18,76.5],[70,74],['Ball out','বল বাইরে']],['var',[81.5,69.5],[72,30],['VAR','VAR']],['goalkick',[50,80],[82.5,52],['Goal kick','গোল কিক']]];
/* ---------- pictures ---------- */
const img=(n,c='',s=420)=>`<img src="art/${n}.webp" width="${s}" height="${s}" alt="" class="${c}" draggable="false">`;
/* the picture for each law, and for each "what just happened" card */
const PIC={field:'field',ball:'ballp',players:'players',kit:'kit',referee:'referee',officials:'officials',var:'var',time:'time',kickoff:'kickoff',inout:'inout',goal:'goalp',offside:'offside',fouls:'fouls',freekick:'freekick',penalty:'penalty',throwin:'throwin',goalkick:'goalkick',corner:'corner'};
const moment=q=>/disallowed/.test(q.k)?'goalp':/sent off/.test(q.k)?'redcard':/onside/.test(q.k)?'officials':/retake/.test(q.k)?'penalty':/eight/.test(q.k)?'keeper':/injury/.test(q.k)?'waiting':PIC[q.r?.[0]]||'referee';
const TAG={off:['Offside','অফসাইড'],on:['Play on','খেলা চলবে'],goal:['Goal','গোল'],still:['Still in','এখনো ভেতরে'],out:['Out','বাইরে']};
const tag=(k,o)=>({text:t(TAG[k]),bg:{off:'#e0241c',out:'#e0241c',goal:'#fff'}[k]||'#fff5ef',ink:/off|out/.test(k)?'#fff':'#2b0811',...o});
/* Rules that are easier to see than to read. Same shape as the offside examples. */
const DEMO={
kickoff:{view:'attack',plain:1,us:[[33,54.6],[24,60],[46,59]],them:[[34,3],[24,41],[44,41],[34,38]],chase:0,path:[[34,52.5],[25.5,58]],tags:[]},
inout:{plain:1,us:[[10,33]],them:[[34,3],[20,16]],chase:0,pace:6,loft:0,path:[[9,30.5],[-3.4,13.5]],tags:[['still',{at:2.1,till:2.88,x:4,y:19}],['out',{at:2.85,x:3,y:14}]]},
goal:{plain:1,joy:1,us:[[38,25],[25,20]],them:[[33,1.2],[27,13],[46,14]],dive:-1,chase:0,path:[[37.6,22.5],[36.3,-2]],tags:[['goal',{}]]},
freekick:{plain:1,joy:1,loft:5.5,us:[[41.4,28.4],[24,19.5]],them:[[32,1.2],[34.6,16.6],[36.6,16.8],[38.6,17]],wall:1,dive:-1,path:[[40,26],[36.2,-1.6]],tags:[['goal',{}]]},
penalty:{plain:1,joy:1,us:[[34,13.4],[23,21.5],[46,22]],them:[[34,0],[28,23],[41,23]],dive:-1,chase:0,path:[[34,11],[36.4,-1.8]],tags:[['goal',{}]]},
throwin:{plain:1,throw:1,us:[[-.6,27],[19,22]],runs:{1:[13.6,18]},them:[[34,3],[24,16],[13,33]],chase:0,path:[[.4,26],[12.8,16.4]],tags:[]},
goalkick:{plain:1,us:[[27,25],[42,23]],them:[[34,.8],[29,3.6],[17,31],[50,34]],nokeeper:0,chase:0,path:[[29,5.4],[49,32]],tags:[]},
corner:{plain:1,joy:1,us:[[-1,-1],[40,15],[30,11]],runs:{1:[37.4,7]},them:[[34,1.2],[33,7],[44,9]],chase:0,dive:-1,path:[[.7,.7],[36.6,5.6],[36,-1.6]],tags:[['goal',{}]]}};
/* A drawn passage of play with its own replay button. The canvas is started by live(). */
const SCENES=new Map;
const scene=(s,line,id,tags=[],view='scene')=>{SCENES.set(id,[s,{line,tags,view}]);
 return`<div class="scene ${view}"><canvas data-scene="${id}" role="img" aria-label="${t(s.alt||s.t)}"></canvas><button class="again" data-again="${id}" aria-label="${t(['Play again','আবার দেখুন'])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 4v4h4"/></svg></button></div>`};
const live=root=>root.querySelectorAll('canvas[data-scene]').forEach(c=>{const x=SCENES.get(c.dataset.scene);if(x&&!c._stage)Art.scene(c,...x)});
/* computers and tablets. A phone held sideways keeps the phone layout. The same line is in app.css */
const WIDE=matchMedia('(min-width:900px) and (min-height:501px)');
/* ---------- home ---------- */
/* the Android file on GitHub. Leave it empty to hide the download button. */
const APK='https://github.com/munim456/offside/releases/latest/download/Offside.apk';
const finder=()=>`<div class="search"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6"/><path d="M13 13l5 5"/></svg><label for="find">${t(['Search the rules','নিয়ম খুঁজুন'])}</label><input id="find" type="search" autocomplete="off" placeholder="${t(['Handball, red card, throw-in','হ্যান্ডবল, লাল কার্ড, থ্রো-ইন'])}"><div class="hits" id="hits" aria-live="polite" hidden></div></div>`;
const FILMS={};
const checkCard=()=>`<section class="band ai"><div><h2>${t(['Was it offside? Ask the AI','অফসাইড ছিল কি? এআইকে জিজ্ঞাসা করুন'])}</h2><p class="lead">${t(['Give a clip from a match. The AI finds the players, draws the offside line and writes a report. The clip stays on your phone.','ম্যাচের একটি ভিডিও দিন। এআই খেলোয়াড় খুঁজে অফসাইড লাইন আঁকবে ও রিপোর্ট দেবে। ভিডিও আপনার ফোনেই থাকে।'])}</p><a class="btn go" href="#check">${t(['Check a video','ভিডিও যাচাই করুন'])}</a></div><a class="clip" href="#check" tabindex="-1" aria-hidden="true">${img('offside')}<i></i></a></section>`;
function home(){
 const wide=matchMedia('(min-width:900px),(min-width:560px) and (max-height:500px)').matches,film='art/hero-'+(wide?'wide':'tall');
 $('#app').innerHTML=`<section class="open"><div class="melt"><video muted playsinline loop preload="auto" poster="${film}.webp" aria-hidden="true" tabindex="-1"></video></div>
 <div class="say"><h1>${t(['Fall in love with football, one rule at a time','একটি একটি নিয়মে ভালোবাসুন ফুটবলকে'])}</h1><p>${t(['Step inside the stadium and see all 18 rules from six cameras.','স্টেডিয়ামে ঢুকুন, ছয়টি ক্যামেরায় দেখুন ১৮টি নিয়ম।'])}</p></div>
 </section><div class="do"><a class="cta" href="#offside"><span>${t(['Watch offside in 3D','৩ডি-তে অফসাইড দেখুন'])}</span><img src="art/cta-watch.webp" width="220" height="220" alt=""></a><a class="cta dark" href="#referee"><span>${t(['Test yourself','নিজেকে যাচাই করুন'])}</span><img src="art/cta-test.webp" width="220" height="220" alt=""></a></div>
 <section class="band ask">${finder()}<a class="btn line home-ask" href="#ask">${BUBBLE}<span>${t(['Ask the referee in your own words','নিজের ভাষায় রেফারিকে জিজ্ঞাসা করুন'])}</span></a></section>
 ${Scores.today()}
 <section class="band"><h2>${t(['See every rule happen','প্রতিটি নিয়ম চোখে দেখুন'])}</h2><div class="swipe shots">${[...new Set(['offside','penalty','fouls','freekick','goal','var',...ORDER()])].map(k=>`<a href="${to(k)}"><img src="art/see-${k}.webp" width="520" height="400" alt="" loading="lazy" decoding="async"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg><span>${t(LAW[k].t)}</span></a>`).join('')}</div></section>
 <section class="band pitchy" id="by-pitch"><div><h2>${t(['Tap the pitch to find a rule','মাঠে ট্যাপ করে নিয়ম খুঁজুন'])}</h2><p class="lead">${t(['Each name sits where that rule usually matters.','যে নিয়ম যেখানে বেশি লাগে, নামটি সেখানেই আছে।'])}</p></div>
 <div class="map"><canvas aria-hidden="true"></canvas>${SPOTS.map((s,i)=>`<button style="--x:${s[1][0]};--y:${s[1][1]};--u:${s[2][0]};--v:${s[2][1]};--i:${i}" data-law="${s[0]}"${s[4]?' class="hot"':''}><i aria-hidden="true"></i><span>${t(s[3])}</span></button>`).join('')}</div></section>
 ${Tactics.card()}
 <section class="band" id="by-moment"><h2>${t(['What just happened?','এইমাত্র কী হলো?'])}</h2><p class="lead">${t(['Watching a match? Pick what you saw.','ম্যাচ দেখছেন? যা দেখলেন তা বেছে নিন।'])}</p><div class="swipe qs">${Q.map((q,i)=>`<button data-q="${i}">${img(moment(q))}<span>${t(q.t)}</span></button>`).join('')}</div></section>
 <section class="band"><a class="sevenlink" href="#game"><div><h2>${t(['Win all seven','সাতে সাত'])}</h2><p>${t(['Build a team from past World Cup squads and try to win every match, or play a friend’s team.','পুরোনো বিশ্বকাপের দল থেকে একাদশ গড়ুন, সব ম্যাচ জেতার চেষ্টা করুন। বন্ধুর দলের সঙ্গেও খেলা যায়।'])}</p><span class="btn">${t(['Play the game','খেলা শুরু করুন'])}</span></div>${img('trophy')}</a></section>
 <section class="band"><h2>${t(['New this season','এই মৌসুমে নতুন'])}</h2><div class="swipe news">${NEW.map(n=>`<div><b>${num(n[0])}<small>${t(n[1])}</small></b><p>${t(n[2])}</p></div>`).join('')}</div><a class="more" href="#news">${t(['See all changes and what comes next','সব পরিবর্তন ও সামনে যা আসছে'])}</a></section>
 ${APK&&/Android/.test(navigator.userAgent)&&!/OffsideAndroid\//.test(navigator.userAgent)?`<section class="band"><div class="get"><img src="icon-192.png" width="56" height="56" alt=""><div><h2>${t(['Offside for Android','অ্যান্ড্রয়েডের জন্য অফসাইড'])}</h2><p>${t(['The full app as an APK file.','পুরো অ্যাপ, APK ফাইল হিসেবে।'])}</p></div><a class="btn" href="${APK}">${t(['Download for Android','অ্যান্ড্রয়েড অ্যাপ ডাউনলোড করুন'])}</a></div></section>`:''}
 ${Account.invite()}
 <section class="band" id="install" hidden></section>`;
 $('#find').addEventListener('input',search);installCard();passing();Scores.start();
 const v=$('.open video');
 /* the film never stops and has no buttons. When the phone pauses it (another app, a call, battery saver), it starts again by itself or at the next tap.
    It rests while it is far off the screen and is moving again before it comes back */
 const calm=Art.calm();let near=true;const off=new AbortController(),on={signal:off.signal,passive:true};
 const go=()=>{if(!v.isConnected)return off.abort();if(v.src&&!calm&&near&&!document.hidden&&v.paused)v.play().catch(()=>{})};
 /* the whole film is loaded before it moves, so a slow connection can never make it stop in the middle */
 (FILMS[film]??=fetch(film+'.mp4').then(r=>r.ok?r.blob():Promise.reject()).then(b=>URL.createObjectURL(b))).catch(()=>{delete FILMS[film];return film+'.mp4'}).then(u=>{if(v.isConnected){v.src=u;go()}});
 /* the still picture drifts slowly closer until the film is ready, then settles back into place */
 const drift=calm?null:v.animate({scale:[1,1.08]},{duration:7000,direction:'alternate',iterations:Infinity,easing:'ease-in-out'});
 v.addEventListener('playing',()=>{if(!drift)return;const at=getComputedStyle(v).scale;drift.cancel();v.animate({scale:[at,1]},{duration:900,easing:'ease-out'})},{once:true});
 v.muted=true;v.onpause=()=>setTimeout(go,300);v.oncanplay=v.onended=go;
 document.addEventListener('visibilitychange',go,on);for(const k of['pageshow','focus'])addEventListener(k,go,on);
 for(const k of['touchend','click'])document.addEventListener(k,go,on);
 new IntersectionObserver(([e],io)=>{if(!v.isConnected)return io.disconnect();near=e.isIntersecting;near?go():v.pause()},{rootMargin:'300px 0px'}).observe(v)}
/* the ball is passed around the home pitch from one rule to the next */
function passing(){
 const cv=$('.map canvas'),pins=$$('.map button'),wide=WIDE.matches,to=[7,4,3,5,2,6,8,10,11,9];let hit=-1;
 const view=wide?'arenaw':'arena',spot=i=>{const[u,v]=SPOTS[i][wide?2:1];return Art.ground(view,u/100+(wide?.05:u>60?-.13:.13),v/100+.03)};
 /* the objects drop onto the grass one after another the first time the stadium is seen */
 if(!Art.calm()&&cv.animate)new IntersectionObserver(([e],io)=>{if(!e.isIntersecting)return;io.disconnect();
  pins.forEach((p,i)=>p.animate([{transform:'translate(-50%,-130%) scale(.7)',opacity:0},{transform:'translate(-50%,-50%)',opacity:1,offset:.6},{transform:'translate(-50%,-58%)',offset:.78},{transform:'translate(-50%,-50%)'}],{duration:620,delay:60+i*55,easing:'ease-out',fill:'backwards'}))},{threshold:.12}).observe(cv);
 Art.stage(cv,view,(F,s)=>{
  if(Art.calm())return false;
  const T=1.9,n=Math.floor(s/T),k=Math.min(1,(s-n*T)/1.25),a=spot(to[n%to.length]),b=spot(to[(n+1)%to.length]),d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const e=Art.ease(k),x=Art.mix(a[0],b[0],e),y=Art.mix(a[1],b[1],e);
  F.ball(x,y,4*Math.min(9,d*.16)*k*(1-k),d*e,b[0]-a[0],b[1]-a[1]);
  if(k===1&&hit!==n){hit=n;pins[to[(n+1)%to.length]]?.firstChild.animate({scale:[1,1.16,1]},{duration:420,easing:'ease-out'})}
  return n<24})}
/* ---------- one rule: the film, its steps and the words ---------- */
const film=k=>k==='offside'?reel(Film.FILMS[k],t(LAW[k].t),`data-film="${k}" data-kept="cine"`,[Sim.FILM,...Sim.ANGLES]):reel(Film.FILMS[k],t(LAW[k].t),`data-film="${k}"`,Sim.ANGLES);
/* the examples, the quiz and the board have the first three cameras */
const REELS=new Map,short=(id,steps,name,cls='')=>{REELS.set(id,steps);const near=/shorts|mine/.test(cls);return reel(steps,name,`data-reel="${id}"${near?' data-kept="near"':''}`,near?[Sim.FILM,Sim.ANGLES[1],Sim.ANGLES[0]]:Sim.ANGLES.slice(0,3),cls)};
const reel=(steps,name,data,angles,cls='')=>`<div class="film ${cls}" ${data}><div class="screen"><canvas class="note" role="img" aria-label="${name}"></canvas><button class="again"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M8 5l11 7-11 7z"/><path class="wait" d="M8 5v14M16 5v14"/></svg></button></div>
 <ol class="told">${steps.map(s=>`<li><button data-step><span>${t(s.c)}</span></button></li>`).join('')}</ol><p class="cap" aria-hidden="true"></p>
 <div class="angles" role="group" aria-label="${t(['Camera','ক্যামেরা'])}">${angles.map(([a,n])=>`<button data-angle="${a}" aria-pressed="false">${t(n)}</button>`).join('')}</div></div>`;
/* Every rule has its own layout (rules.css). The words are the same everywhere, only their form changes.
   players: rows that open. kickoff: cards that turn over, like the coin. var: one answer at a time on a screen. */
const FORM={
players:a=>a.map(([h,p],i)=>`<details class="qa" name="qa"${i?'':' open'}><summary><h3>${h}</h3></summary><p>${p}</p></details>`).join(''),
kickoff:a=>a.map(([h,p])=>`<button class="qa" data-flip aria-expanded="false"><span class="face"><b>${h}</b></span><span class="face reply" aria-hidden="true">${p}</span></button>`).join(''),
var:a=>`<div class="monitor" aria-live="polite">${a.map(([h,p],i)=>`<div class="qa"${i?'':' data-on'}><h3>${h}</h3><p>${p}</p></div>`).join('')}</div><div class="clips">${a.map(([h],i)=>`<button data-clip="${i}" aria-pressed="${!i}">${h}</button>`).join('')}</div>`};
const words=k=>{const a=(EXPLAIN[k]||[]).map(([h,p])=>[t(h),t(p)]);return a.length?(FORM[k]||(a=>a.map(([h,p])=>`<div class="qa"><h3>${h}</h3><p>${p}</p></div>`).join('')))(a):''};
/* a fact that lists two or three cases is shown as that many cards. If its text is edited and no longer fits, it stays one line */
const CASES={fouls:3,freekick:2};
const sized=s=>s.replace(/[0-9০-৯]+(?:\.[0-9০-৯]+)?(?: (?:m(?![a-z])|মিটার),?)?/g,'<b>$&</b>');
const gist=(k,f)=>{const n=CASES[k],one=n&&f[0]?t(f[0]).split(/(?<=[.।])\s+/):[],cut=n&&one.length===n;
 return(cut?`<ul class="cases">${one.map(x=>`<li>${x}</li>`).join('')}</ul>`:'')+`<ul class="facts">${(cut?f.slice(1):f).map(x=>`<li>${sized(t(x))}</li>`).join('')}</ul>`};
const layout=()=>{
 $$('#app [data-flip]').forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',on);b.children[0].setAttribute('aria-hidden',on);b.children[1].setAttribute('aria-hidden',!on)});
 $$('#app [data-clip]').forEach((b,i,all)=>b.onclick=()=>{all.forEach(x=>x.setAttribute('aria-pressed',x===b));$$('#app .monitor .qa').forEach((q,j)=>q.toggleAttribute('data-on',i===j))})};
const start=()=>{$$('[data-film]').forEach(e=>Film.open(e,e.dataset.film,t,num));$$('[data-reel]').forEach(e=>e._film||Film.open(e,REELS.get(e.dataset.reel),t,num))};
const ORDER=()=>GROUPS.flatMap(g=>g[1].split(' ')),to=k=>k==='offside'?'#offside':'#law-'+k;
const lawName=k=>LAW[k].n==='VAR'?t(['VAR protocol','VAR প্রটোকল']):t(['Law ','আইন '])+num(LAW[k].n);
const beside=k=>{const o=ORDER(),i=o.indexOf(k),a=(j,c,n)=>o[j]?`<a class="${c}" href="${to(o[j])}"><small>${t(n)}</small>${t(LAW[o[j]].t)}</a>`:'<span></span>';return`<nav class="beside" aria-label="${t(['Other rules','অন্য নিয়ম'])}">${a(i-1,'back',['Previous rule','আগের নিয়ম'])}${a(i+1,'next',['Next rule','পরের নিয়ম'])}</nav>`};
function law(){
 const k=location.hash.slice(5),l=LAW[k];
 $('#app').innerHTML=`<section class="band rule lay law-${k}"><div class="head"><a href="#rules">${t(['All the rules','সব নিয়ম'])}</a><h1>${t(l.t)}</h1><p class="lead">${lawName(k)}. ${t(['Six cameras. Drag the picture to look around.','ছয়টি ক্যামেরা। ছবি টেনে চারপাশ দেখুন।'])}</p></div>${film(k)}
 <div class="text"><div class="gist"><h2>${t(['In short','সংক্ষেপে'])}</h2>${gist(k,l.f)}</div>${words(k)&&`<div class="long"><h2>${t(['In more detail','বিস্তারিত'])}</h2><div class="words">${words(k)}</div></div>`}</div>
 <div class="end"><p><a href="${IF}${l.u}/">${t(['Read the official wording','অফিসিয়াল নিয়ম পড়ুন (ইংরেজি)'])}</a></p>${beside(k)}</div></section>`;layout();start()}
function rules(){
 $('#app').innerHTML=`<section class="band"><h1>${t(['All the rules','সব নিয়ম'])}</h1><p class="lead">${t(['Tap a rule to watch it in 3D and read it in easy words.','যেকোনো নিয়মে ট্যাপ করুন, ৩ডি-তে দেখুন, সহজ ভাষায় পড়ুন।'])}</p>${finder()}<div class="groups">${GROUPS.map(g=>`<div><h2>${t(g[0])}</h2><div class="list">${g[1].split(' ').map(k=>`<button data-law="${k}">${img(PIC[k]||'referee')}<span>${t(LAW[k].t)}<small>${LAW[k].n==='VAR'?t(['Protocol','প্রটোকল']):t(['Law ','আইন '])+num(LAW[k].n)}</small></span></button>`).join('')}</div></div>`).join('')}</div></section>${Tactics.card()}`;
 $('#find').addEventListener('input',search);
}
const ALSO=[
['Rings, earrings and other accessories are allowed if they are not dangerous and are safely covered.','আংটি, কানের দুল ও অন্য অলংকার বিপজ্জনক না হলে এবং নিরাপদে ঢাকা থাকলে পরা যায়।'],
['If a player fouls to stop a clear chance but play goes on and the goal is scored, that player gets no card for stopping the chance.','স্পষ্ট গোলের সুযোগ থামাতে ফাউল হলেও খেলা চলতে দিয়ে গোল হয়ে গেলে, সুযোগ নষ্ট করার জন্য আর কার্ড হয় না।'],
['VAR can put it right when a card was shown but a player of the other team did the offence.','এক দলের খেলোয়াড়কে কার্ড দেখানো হলেও অপরাধটি অন্য দলের কারও হলে VAR তা শুধরাতে পারে।'],
['Senior national teams can use eight substitutes in a friendly, or up to eleven if both teams agree.','জাতীয় দলের প্রীতি ম্যাচে আটজন বদলি নামানো যায়। দুই দল রাজি হলে সর্বোচ্চ এগারোজন।'],
['When a match ends because a team has fewer than seven players, that team normally loses it.','কোনো দলে সাতজনের কম থাকায় ম্যাচ বন্ধ হলে সাধারণত সেই দলই হারে।']],
OPTIONAL=[
['A red card for covering the mouth while speaking to an opponent in a provoking or insulting way.','প্রতিপক্ষকে উসকানি বা অপমান করে কথা বলার সময় মুখ ঢাকলে লাল কার্ড।'],
['A red card for walking off the pitch in protest at a decision, or for telling others to do it.','সিদ্ধান্তের প্রতিবাদে মাঠ ছেড়ে গেলে বা অন্যদের ছাড়তে বললে লাল কার্ড।'],
['VAR may check a corner that was clearly given by mistake.','স্পষ্ট ভুল করে দেওয়া কর্নার VAR দেখতে পারে।'],
['The referee may wear a small camera on the body.','রেফারি শরীরে ছোট ক্যামেরা পরতে পারেন।']];
function news(){$('#app').innerHTML=`<section class="band"><h1>${t(['New this season','এই মৌসুমে নতুন'])}</h1><p class="lead">${t(['What changed in the 2026/27 rules.','২০২৬/২৭ সালের নিয়মে যা বদলেছে।'])}</p><ul class="list new">${NEW.map(n=>`<li><b>${num(n[0])}<small>${t(n[1])}</small></b><p>${t(n[2])}</p></li>`).join('')}</ul><h2>${t(['Also new','আরও যা বদলেছে'])}</h2>${li(ALSO)}<h2>${t(['Only where the competition chooses it','শুধু যে প্রতিযোগিতা চাইবে'])}</h2>${li(OPTIONAL)}</section>
 ${checkCard()}
 <section class="band ai"><div><span class="soon">${t(['Coming soon','শিগগিরই আসছে'])}</span><h2>${t(['AI referee for fouls','ফাউলের জন্য এআই রেফারি'])}</h2><p class="lead">${t(['Add a short video of a foul or any other moment. You will get a simple report on how it should be handled in a real match.','ফাউল বা যেকোনো মুহূর্তের ছোট ভিডিও দিন। আসল ম্যাচে সেটি কীভাবে সামলানো উচিত, তার সহজ রিপোর্ট পাবেন।'])}</p>${li([['What happened','কী ঘটেছে'],['The likely decision and any card','সম্ভাব্য সিদ্ধান্ত ও কার্ড'],['How play restarts','খেলা কীভাবে আবার শুরু হবে'],['The rule behind it, and how sure the AI is','কোন নিয়মে, আর এআই কতটা নিশ্চিত']])}<button class="btn" disabled>${t(['Add a video (not active yet)','ভিডিও দিন (এখনো চালু হয়নি)'])}</button></div>
 <div class="clip" aria-hidden="true">${img('tackle')}<i></i></div></section>`}
function referee(){
 $('#app').innerHTML=`<section class="band"><h1>${t(['You are the referee','এবার আপনি রেফারি'])}</h1><p class="lead">${t(['New questions every time, about every rule.','প্রতিবার নতুন প্রশ্ন, সব নিয়ম নিয়ে।'])}</p><div class="prog" id="prog" aria-hidden="true"></div><div class="quiz" id="quiz"></div></section>`;
 quiz()}
const BUBBLE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11h-8.5L7 20v-4H4z"/><path d="M8 9.3h8M8 12.3h5"/></svg>';
const strip=s=>s.toLowerCase().replace(/[-\s]+/g,' ').trim();
const buildIndex=()=>[...Object.entries(LAW).map(([k,l])=>({a:`data-law="${k}"`,o:l})),...Q.map((q,i)=>({a:`data-q="${i}"`,o:q}))].map(e=>({...e,h:strip([...e.o.t,e.o.k].join(' ')),b:strip(e.o.f.flat().join(' ')+(e.o===LAW.offside?DET.flat(2).join(' '):''))}));
let IDX=buildIndex();
function search(){
 const w=strip($('#find').value).split(' ').filter(Boolean),h=$('#hits');h.hidden=!w.length;if(!w.length)return;
 const r=IDX.map(e=>({e,s:w.every(x=>e.h.includes(x))?2:w.every(x=>(e.h+' '+e.b).includes(x))?1:0})).filter(x=>x.s).sort((a,b)=>b.s-a.s).slice(0,6);
 h.innerHTML=(r.length?r.map(({e})=>`<button ${e.a}>${t(e.o.t)}<small>${t(e.o.f[0]).slice(0,90)}…</small></button>`).join(''):`<p>${t(['No rule matches that. Try one word, such as "corner" or "card".','মিলছে না। একটি শব্দ লিখে দেখুন, যেমন "কর্নার" বা "কার্ড"।'])}</p>`)+`<button class="toask" data-toask>${BUBBLE}<span>${t(['Ask the referee this','রেফারিকে এটি জিজ্ঞাসা করুন'])}</span></button>`;
 /* on a phone the keyboard and the menu cover the lower half, so the search box moves to the top */
 const y=$('.search').getBoundingClientRect().top-$('.top').offsetHeight-22;if(!WIDE.matches&&y>4)scrollBy({top:y,behavior:Art.calm()?'auto':'smooth'})}
function panel(label,title,body,top=''){
 const d=$('#dlg');
 d.innerHTML=`<div class="sheet"><div class="bar"><span>${label}</span><button class="btn line" id="shut">${t(['Close','বন্ধ করুন'])}</button></div>${top}<h2 id="dlg-t">${title}</h2>${body}</div>`;live(d);
 if(!d.open)d.showModal();d.scrollTop=0;$('#shut').onclick=()=>d.close()}
function sheet(o,law){
 const key=law&&Object.keys(LAW).find(k=>LAW[k]===o),demo=DEMO[key];
 const top=demo?scene({...demo,t:o.t},0,'law',demo.tags.map(([k,x])=>tag(k,x)),demo.view):`<div class="show">${img(law?PIC[key]||'referee':moment(o))}</div>`;
 panel(law?(o.n==='VAR'?t(['VAR protocol','VAR প্রটোকল']):t(['Law ','আইন '])+num(o.n)):t(['Possible reasons','সম্ভাব্য কারণ']),t(o.t),
 `<ul class="facts">${o.f.map(f=>`<li>${t(f)}</li>`).join('')}</ul>${law?`<p><a href="${IF}${o.u}/">${t(['Read the official wording','অফিসিয়াল নিয়ম পড়ুন (ইংরেজি)'])}</a></p>`:`<div class="row">${o.r.map(k=>`<button class="btn" data-law="${k}">${t(LAW[k].t)}</button>`).join('')}</div>`}`,top)}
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
/* the same set-up for the three cameras */
const mine=()=>{const off=judge().pos&&src==='pass',path=[src==='goalkick'?[34,71]:[...ballPos()],go?[Math.max(3,S.A[0]+(34-S.A[0])*.35),Math.max(6,S.A[1]-14)]:[Math.min(62,S.A[0]+13),Math.max(5,S.A[1]-7)]],[x,y]=path[0];
 return Film.fromPlay({us:[S.A,...(src==='goalkick'?[]:[src==='corner'?[-.6,-.6]:[x-1.2,y+1.6]])],them:S.T,path},{line:src==='pass'?judge().line:null,tag:off&&go?[TAG.off,'bad']:[TAG.on,'good'],leave:!go,slow:1,c:['Your set-up, seen by the three cameras.','আপনার সাজানো খেলা, তিনটি ক্যামেরায়।']})};
let mineKey='';
const showMine=()=>{const e=$('.mine'),k=JSON.stringify([S,src,go]);if(!e?._film||dragging||k===mineKey)return;mineKey=k;e._film.set([mine()])};
/* where everyone is drawn. They glide to where the rules say they are. */
let shown=null,sim=null;
const goals=()=>{const b=ballPos(),k=played?played.k:0,mix=(p,q)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];
 return{a:played&&go?mix(S.A,played.to):S.A,b:played?mix(b,played.ball):b,t:S.T,l:judge().line}};
function paintSim(F,s){
 const g=goals(),snap=!shown||Art.calm()||played;
 if(!shown)shown={a:[...g.a],b:[...g.b],t:g.t.map(p=>[...p]),l:g.l,far:0,s};
 const q=1-Math.exp(-14*Math.min(.05,Math.max(0,s-shown.s)));shown.s=s;let still=true;
 const near=(p,to,id)=>{const f=snap||dragging===id?1:q,dx=(to[0]-p[0])*f,dy=(to[1]-p[1])*f;p[0]+=dx;p[1]+=dy;const m=Math.hypot(dx,dy);if(m>.004)still=false;return[m,dx,dy]};
 const old=[...shown.a],oldB=[...shown.b],ma=near(shown.a,g.a,'a'),mb=near(shown.b,g.b,'b'),mt=g.t.map((p,i)=>near(shown.t[i],p,'t'+i));
 shown.l+=(g.l-shown.l)*(snap||dragging?1:q);shown.far+=Math.max(...mt.map(m=>m[0]),ma[0]);shown.roll=(shown.roll||0)+mb[0];
 const y=shown.l,b=ballPos(),A=shown.a,B=shown.b,j=judge(),k=played?played.k:0;
 if(src==='pass'){F.shape([[0,0],[68,0],[68,Math.max(0,y)],[0,Math.max(0,y)]],'#d6183c4d');F.line(y)}
 if(played){F.stroke([[b[0],b[1],1],[B[0],B[1],1]],'#ffffffb0',2,[2,6]);if(go)F.man('us_stand0',S.A[0],S.A[1],{a:.4})}
 if(src!=='goalkick'){
  const dx=played?played.ball[0]-b[0]:S.A[0]-b[0],x=b[0]+(src==='pass'?(dx<0?2.1:-2.1):-1.4),z=b[1]+(src==='corner'?-1:src==='throwin'?0:1),a=src==='throwin'||src==='corner'?90:Math.abs(dx)>14?45:0;
  F.man(src==='throwin'?(played?'us_thrown90':'us_throw90'):played&&k<.4?'us_kick'+a:played?'us_stand0':'us_back'+a,x,z,{flip:dx<0&&a>0})}
 shown.t.forEach((p,i)=>{const m=mt[i];m[0]>.05&&i?F.run('them',...p,m[1],m[2],shown.far):F.man(i?'them_stand180':'gk_ready',...p,{flip:i%2})});
 F.ring(...A,Art.calm()?undefined:s);
 ma[0]>.02?F.run('us',...A,...(played?[played.to[0]-S.A[0],played.to[1]-S.A[1]]:[ma[1],ma[2]]),shown.far):F.man(played&&go&&k===1?'us_kick0':'us_stand0',...A);
 F.ball(...B,src==='throwin'&&!played?6.6:played?Math.sin(Math.PI*k)*Math.min(5,Math.hypot(played.ball[0]-b[0],played.ball[1]-b[1])*.14):0,shown.roll,B[0]-oldB[0]||0,B[1]-oldB[1]||-1);
 if(played&&k===1&&go&&j.pos&&src==='pass'){const [x,z]=A;F.stroke([[x-2.6,z+1.4],[x+2.6,z+4.6]],'#fff',3);F.stroke([[x+2.6,z+1.4],[x-2.6,z+4.6]],'#fff',3)}
 /* the ring stops pulsing when nobody has touched the pitch for a while */
 if(!still||played&&k<1)shown.busy=s;return!Art.calm()&&s-(shown.busy??=s)<6}
let dragging=null;
function drawSim(){
 const f=$('#field');if(!f)return;const j=judge(),k=played?played.k:0,g=goals();
 const lab={opp:['Second-last opponent','শেষ থেকে দ্বিতীয় প্রতিপক্ষ'],ball:['Level with the ball','বলের সমান লাইন'],half:['Halfway line','মাঝরেখা']}[j.why];
 const put=(e,p)=>{const [x,y]=Art.pct('attack',...p);e.style.left=x+'%';e.style.top=y+'%'};
 for(const e of f.querySelectorAll('[data-d]')){const d=e.dataset.d;put(e,d==='a'?g.a:d==='b'?g.b:S.T[+d[1]]);if(d==='b')e.hidden=src!=='pass'}
 const n=$('#linelab');n.style.visibility=src==='pass'?'':'hidden';n.textContent=t(lab);
 sim?.kick();
 const v=played&&k<1?['',['The ball is played','বল খেলা হয়েছে'],['The red line stays where it was at this moment.','লাল লাইন এই মুহূর্তের জায়গাতেই থাকে।']]:verdict(),c=$('#call');
 const h=`<strong>${t(v[1])}</strong><p>${t(v[2])}</p>`;c.className='call '+v[0];if(c.dataset.h!==h){const had=c.dataset.h;c.dataset.h=h;c.innerHTML=h;if(had&&!dragging&&!Art.calm())c.firstChild.animate({opacity:[0,1],translate:['0 8px','0 0']},{duration:260,easing:'ease-out'})}
 showMine();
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
 const t0=performance.now()+120,step=n=>{if(!played)return;played.k=Math.min(1,Math.max(0,(n-t0)/1300));drawSim();if(played.k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
const get=d=>d==='a'?S.A:d==='b'?S.B:S.T[+d[1]];
function move(d,x,y,snap){
 const p=get(d);p[0]=Math.min(66,Math.max(2,x));p[1]=Math.min(69,Math.max(1.4,y));pre='';
 if(snap&&d==='a'){const o=S.T.map(q=>q[1]).sort((m,n)=>m-n)[1];if(Math.abs(p[1]-o)<.6)p[1]=o}
 drawSim()}
function bindSim(){
 const f=$('#field');let hold=null;shown=null;
 sim=Art.stage(f.querySelector('canvas'),'attack',paintSim);
 const pt=e=>{const r=f.getBoundingClientRect();return Art.ground('attack',(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)};
 f.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-d]');if(!g)return;reset();const p=get(g.dataset.d),q=pt(e);hold={d:g.dataset.d,x:p[0]-q[0],y:p[1]-q[1]};dragging=g.dataset.d;g.setPointerCapture(e.pointerId);drawSim()});
 f.addEventListener('pointermove',e=>{if(!hold)return;const q=pt(e);move(hold.d,q[0]+hold.x,q[1]+hold.y,1)});
 for(const n of['pointerup','pointercancel'])f.addEventListener(n,()=>{if(hold){hold=null;dragging=null;drawSim()}});
 f.addEventListener('keydown',e=>{const g=e.target.closest('[data-d]'),v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!g||!v)return;e.preventDefault();reset();const p=get(g.dataset.d);move(g.dataset.d,p[0]+v[0],p[1]+v[1],0)})}
/* ---------- the quiz: a level first, then its questions ---------- */
const LEVELS=[['Easy','সহজ','The rules every fan should know','যে নিয়ম সব ভক্তের জানা দরকার'],['Medium','মাঝারি','Numbers, restarts, cards and offside','মাপ, খেলা শুরু, কার্ড ও অফসাইড'],['Hard','কঠিন','The calls people argue about','যেসব সিদ্ধান্ত নিয়ে তর্ক হয়']],ROUND=[7,10,15];
const KIND={play:['Watch and decide','দেখে সিদ্ধান্ত দিন'],T:['True or false?','সত্যি না ভুল?'],C:['Which card?','কোন কার্ড?'],G:['Goal or no goal?','গোল, না গোল নয়?'],R:['How does play go on?','খেলা কীভাবে চলবে?'],N:['Know the number','সংখ্যাটি বলুন'],P:['Pick the answer','উত্তর বেছে নিন']};
let qi=0,ans=[],lv=null,asked=[];
const kind=q=>KIND[q.k]?q.k:q.o?'P':'play',right=q=>q.o?q.ok:q.off,pool=n=>[...QUIZ,...BANK].filter(q=>q.lv===n);
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* Nobody gets a question again until they have had all the others in that level. This remembers what each person has had, oldest first.
   On a new phone the list starts from the answers saved in the database. "from" is when the level last started over. */
const Had=(()=>{
 const KEY='offside-quiz-had',blank=u=>({u,had:[[],[],[]],from:[0,0,0]});let m=null,asked=null;
 try{m=JSON.parse(localStorage.getItem(KEY))}catch{}
 const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(m))}catch{}},mine=()=>{const u=Account.id()||'';if(m?.u!==u||m.had?.length!==3)m=blank(u);return m};
 return{
  async load(){
   const{u}=mine();if(!DB||!u||asked===u)return;asked=u;
   try{const rows=await DB.answered();if(mine().u!==u)return;
    for(const n of[0,1,2]){const ids=new Set(pool(n).map(q=>q.id)),old=rows.filter(([q,at])=>ids.has(q)&&at>m.from[n]&&!m.had[n].includes(q)).map(r=>r[0]);m.had[n]=[...new Set(old),...m.had[n]]}keep()}
   catch(e){asked=null;console.warn('Earlier answers not loaded:',e.message)}},
  add(q){const h=mine().had[q.lv];if(!h.includes(q.id)){h.push(q.id);keep()}},
  forget(){m=null;asked=null;try{localStorage.removeItem(KEY)}catch{}},
  /* the next round: as many kinds of question as possible, all new to this person */
  round(n){
   const all=pool(n),size=Math.min(ROUND[n],all.length),had=new Set(mine().had[n]),out=[];
   let left=mix(all.filter(q=>!had.has(q.id)));
   if(left.length<size){ // everything has been used: take what is left, then start over, with the latest ones kept for last
    out.push(...left);const last=m.had[n].slice(-size);m.had[n]=all.length-out.length-last.length>=size-out.length?last:[];m.from[n]=Date.now();keep();
    const no=new Set([...m.had[n],...out.map(q=>q.id)]);left=mix(all.filter(q=>!no.has(q.id)))}
   const total={},now={};for(const q of all)total[kind(q)]=(total[kind(q)]||0)+1;for(const q of left)now[kind(q)]=(now[kind(q)]||0)+1;
   while(out.length<size){ // take from the kind that has been used least so far, so every round stays mixed
    const k=Object.keys(now).filter(k=>now[k]).sort((a,b)=>now[b]/total[b]-now[a]/total[a]||now[b]-now[a])[0],i=left.findIndex(q=>kind(q)===k);
    out.push(left.splice(i,1)[0]);now[k]--}
   return mix(out)}}})();
/* choices in a new order each time; numbers, cards and yes-or-no stay in their natural order. The database knows a choice by its first place. */
const deal=q=>q.o?{...q,turn:/[PR]/.test(kind(q))?mix(q.o.keys()):[...q.o.keys()]}:q;
/* every start is a new attempt in the database */
function level(n){qi=0;ans=[];DB?.newAttempt();useFresh();lv=n;asked=n===null?[]:Had.round(n).map(deal);if(n===null&&Account.in())Had.load()}
const many=n=>L?`${num(n)}টি প্রশ্ন`:`${n} questions`;
function quiz(){
 const el=$('#quiz');if(!el)return;
 if(lv===null){Had.load();$('#prog').innerHTML='';el.className='quiz levels';el.innerHTML=LEVELS.map((l,i)=>{const n=pool(i).length;return n?`<button class="level l${i}" data-quiz="l${i}"><i class="cards" aria-hidden="true"></i><span><b>${t(l)}</b><small>${t(l.slice(2))}</small></span><em>${many(Math.min(n,ROUND[i]))}</em>${img(['offside','goalp','var'][i])}</button>`:''}).join('');return}
 el.className='quiz';const swap=`<button class="change" data-quiz="levels">${t(['Change level','লেভেল বদলান'])}</button>`;
 $('#prog').innerHTML=asked.map((q,i)=>`<i class="${ans[i]===undefined?i===qi?'now':'':ans[i]===right(q)?'ok':'no'}"></i>`).join('');
 if(qi>=asked.length){const n=ans.filter((a,i)=>a===right(asked[i])).length,more=t(['Play new questions','নতুন প্রশ্ন খেলুন']);el.innerHTML=`<div class="score">${img(n===asked.length?'trophy':'referee')}</div><div class="q"><h3>${L?`${num(asked.length)}টির মধ্যে ${num(n)}টি সঠিক`:`${n} of ${asked.length} calls correct`}</h3><p>${t(['Level:','লেভেল:'])} <b>${t(LEVELS[lv])}</b></p><button class="btn" data-quiz="l${lv}">${more}</button>${lv<2?`<button class="btn line" data-quiz="l${lv+1}">${t([`Play ${LEVELS[lv+1][0]}`,`${LEVELS[lv+1][1]} লেভেল খেলুন`])}</button>`:''}${swap}</div>`;if(!Art.calm())el.querySelector('img').animate({scale:[.5,1.06,1],opacity:[0,1,1]},{duration:520,easing:'ease-out'});if(n===asked.length)Art.confetti();return}
 const q=asked[qi],a=ans[qi],done=a!==undefined,won=a===right(q);Had.add(q);
 const say=won?t(['You got it right. ','আপনি ঠিক বলেছেন। ']):t(['Not this time. ','এবার হলো না। ']),next=`<button class="btn" data-quiz="next">${qi+1<asked.length?t(['Next question','পরের প্রশ্ন']):t(['See your score','ফল দেখুন'])}</button>`;
 const head=`<p class="at"><b>${t(LEVELS[lv])}</b> <span>${L?`${num(asked.length)}টির ${num(qi+1)} নম্বর`:`${qi+1} of ${asked.length}`}</span>${swap}</p><p class="kind">${t(KIND[kind(q)])}</p>`;
 if(q.o)el.innerHTML=`<div class="see"><img src="art/see-${PIC[q.law]?q.law:'referee'}.webp" width="520" height="400" alt=""></div><div class="q">${head}<p>${t(q.t)}</p><div class="picks k${kind(q)}${q.o.length===4&&q.o.every(o=>o.every(x=>x.length<22))?' pairs':''}">${q.turn.map(i=>`<button class="btn line${done?i===q.ok?' yes':i===a?' wrong':'':''}" data-quiz="p${i}"${done?' disabled':''}>${kind(q)==='C'?`<i class="c${i}" aria-hidden="true"></i>`:''}<span>${t(q.o[i])}</span>${done&&i===q.ok?'<b aria-hidden="true">✓</b>':done&&i===a?'<b aria-hidden="true">✕</b>':''}</button>`).join('')}</div>${done?`<div class="call ${won?'':'off'}" role="status"><strong>${t(q.o[q.ok])}</strong><p>${say}${t(q.a)}</p></div>${next}`:''}</div>`;
 else{el.innerHTML=short('q',[Film.fromPlay(q,{line:done&&q.line?secondLast(q):null,tag:done?[TAG[q.off?'off':'on'],q.off?'bad':'good']:null})],t(q.t),'solo')+`<div class="q">${head}<p>${t(q.t)}</p>${done?`<div class="call ${q.off?'off':''}" role="status"><strong>${q.off?t(['Offside','অফসাইড']):t(['Play on','খেলা চলবে'])}</strong><p>${say}${t(q.a)}</p></div>${next}`:`<div class="pick"><button class="btn" data-quiz="1">${t(['Offside','অফসাইড'])}</button><button class="btn" data-quiz="0">${t(['Play on','খেলা চলবে'])}</button></div>`}</div>`;start()}
 if(!Art.calm())el.querySelector(done?'.call':'.q').animate({opacity:[0,1],translate:[done?'0 14px':'28px 0','0 0']},{duration:320,easing:'cubic-bezier(.2,.9,.25,1)'})}
/* nobody is offside in their own half, so the line never goes past halfway */
const secondLast=s=>Math.min(52.5,s.them.map(q=>q[1]-FR).sort((a,b)=>a-b)[1]);
const ex=(a,p,l)=>short(p,a.map(s=>Film.fromPlay(s,{line:l?secondLast(s):null,tag:[TAG[l?'off':'on'],l?'bad':'good'],slow:1,c:s.t.map((x,i)=>`<b>${x}</b> ${s.p[i]}`)})),t(['Examples','উদাহরণ']),'shorts');
const li=a=>`<ul class="facts">${a.map(x=>`<li>${t(x)}</li>`).join('')}</ul>`;
/* Three yes or no checks. A ball rolls along the offside line from one check to the next, and the flag gives the answer.
   Each check: [question, what to look for, the answer that ends it, why play goes on] */
const CHECKS=[
[['Were they past the line when the pass was played?','পাস দেওয়ার মুহূর্তে সে কি লাইন পেরিয়ে ছিল?'],['In the other team’s half, and closer to the goal line than both the ball and the second-last opponent.','প্রতিপক্ষের অর্ধে, আর বল ও শেষ থেকে দ্বিতীয় প্রতিপক্ষ দুটোর চেয়েই গোললাইনের কাছে।'],0,['Level with the defender, behind the ball or in your own half is always fine.','ডিফেন্ডারের সমান লাইনে, বলের পেছনে বা নিজের অর্ধে থাকলে কখনোই সমস্যা নেই।']],
[['Did they get involved?','সে কি খেলায় জড়িয়েছে?'],['They played the ball, got in an opponent’s way, or used a rebound or a save.','সে বল খেলেছে, প্রতিপক্ষকে বাধা দিয়েছে, অথবা ফিরতি বল বা সেভের সুবিধা নিয়েছে।'],0,['Standing in an offside position is not an offence if you stay out of play.','খেলায় না জড়ালে শুধু অফসাইড অবস্থানে দাঁড়ানো অপরাধ নয়।']],
[['Is there an exception?','কোনো ব্যতিক্রম আছে কি?'],['The ball came straight from a throw-in, corner or goal kick, or an opponent deliberately played it. A save does not count.','বল সরাসরি থ্রো-ইন, কর্নার বা গোল কিক থেকে এসেছে, অথবা প্রতিপক্ষ ইচ্ছা করে খেলেছে। সেভ ধরা হয় না।'],1,['The exception makes it legal, even behind the whole defence.','এই ব্যতিক্রমে পুরো রক্ষণের পেছনে থাকলেও বৈধ।']]];
const FLAG='<canvas class="wave" aria-hidden="true"></canvas>';
/* the assistant's flag as real cloth: narrow strips that follow a wave, lighter where they turn to the light. up: 0 is held down, 1 is raised */
function drawFlag(cv,up,wind,time){
 const d=Math.min(3,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w)return;if(cv.width!==Math.round(w*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
 const c=cv.getContext('2d'),L=h*.84,W=w*.66,H=h*.42,n=44;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.translate(w*.2,h*.95);c.rotate((1-up)*1.02);c.translate(0,-L);
 const y=k=>Math.sin(k*5.2-time*7.5)*k**.8*H*(.05+.11*wind)+k*k*H*.3*(1-wind),turn=k=>Math.cos(k*5.2-time*7.5)*k**.6;
 for(let i=0;i<n;i++){const a=i/n,b=(i+1.35)/n,x0=a*W*(1-.07*wind),x1=Math.min(1,b)*W*(1-.07*wind),dy=y(a),s=turn(a)*(.25+.75*wind);
  for(const j of[0,1]){const red=(a<.5)===(j===0),l=1+s*.2;c.fillStyle=red?`rgb(${Math.round(206*l)} ${Math.round(24*l)} ${Math.round(38*l)})`:`rgb(${[238,234,238].map(v=>Math.min(255,Math.round(v*(1+s*.13-.02)))).join(' ')})`;c.fillRect(x0,dy+j*H/2,x1-x0,H/2+.4)}}
 const g=c.createLinearGradient(-w*.035,0,w*.035,0);g.addColorStop(0,'#8d8689');g.addColorStop(.35,'#fff');g.addColorStop(1,'#6e666a');c.fillStyle=g;c.beginPath();c.roundRect(-w*.035,-h*.02,w*.07,L+h*.02,w*.035);c.fill();
 c.fillStyle='#2b0811';c.beginPath();c.roundRect(-w*.045,L*.74,w*.09,L*.26,w*.03);c.fill()}
function bindPath(){
 const root=$('#path'),ball=root.querySelector('.ball'),out=root.querySelector('.ruling'),all=[...root.querySelectorAll('.check')];let at=0,end=null,seen=false;
 const tape=root.querySelector('.checks'),flag=out.querySelector('.wave'),S={x:0,y:0,x0:0,y0:0,x1:0,y1:0,t:1,far:0,up:0,wind:.15,v:0,set:false,on:false};let last=0,clock=0,timer=0;
 const spot=()=>{const n=all[at].querySelector('.node'),wide=WIDE.matches,r=root.querySelector('.checks').getBoundingClientRect(),q=n.getBoundingClientRect();
  let x=q.left-r.left+q.width/2,y=q.top-r.top+q.height/2;if(end){if(wide)x=r.width-16;else y=r.height-16}
  return[x,y]};
 /* the ball rolls as far as it turns, and the line lights up behind it */
 const roll=()=>{const size=42,[x,y]=[S.x,S.y],f=((Math.round(S.far/(Math.PI*size)*16)%16)+16)%16;ball.style.transform=`translate(${x}px,${y}px)`;ball.style.backgroundPositionX=f/15*100+'%';tape.style.setProperty('--lit',(WIDE.matches?x:y)+'px')};
 const step=now=>{timer=0;if(!root.isConnected)return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;clock+=dt;
  if(S.t<1){const len=Math.hypot(S.x1-S.x0,S.y1-S.y0);S.t=Math.min(1,S.t+dt/Math.max(.55,Math.min(1.25,len/420)));const k=S.t,e=1-(1-k)**3,x=S.x0+(S.x1-S.x0)*e,y=S.y0+(S.y1-S.y0)*e;S.far+=(x-S.x)+(y-S.y);S.x=x;S.y=y;if(S.t===1)land();roll()}
  const want=end==='off'&&S.t>.72?1:0;S.v+=((want-S.up)*95-S.v*11)*dt;S.up+=S.v*dt;S.wind+=((want?1:.15)-S.wind)*Math.min(1,dt*3);drawFlag(flag,S.up,S.wind,clock);
  if(S.on)timer=requestAnimationFrame(step)};
 const wake=()=>{if(!timer&&!Art.calm()){last=performance.now();timer=requestAnimationFrame(step)}};
 const land=()=>{const n=end?null:all[at].querySelector('.node');n?.animate({boxShadow:['0 0 0 0 #fffc','0 0 0 16px #fff0']},{duration:620,easing:'ease-out'})};
 const aim=jump=>{const[x,y]=spot();if(jump||!S.set||Art.calm()){Object.assign(S,{x,y,x0:x,y0:y,x1:x,y1:y,t:1,set:true});roll();if(Art.calm()){S.up=end==='off'?1:0;drawFlag(flag,S.up,S.up,.4)}}else{Object.assign(S,{x0:S.x,y0:S.y,x1:x,y1:y,t:0});wake()}};
 const show=()=>{
  all.forEach((c,i)=>{c.dataset.at=i<at?'done':i>at?'later':end?'done':'now';c.querySelectorAll('button').forEach(b=>{b.disabled=i>at;if(i>=at&&!(end&&i===at))b.setAttribute('aria-pressed',false)})});
  const v=!end?['',['The flag is down','পতাকা নামানো'],['Think of a goal you saw. Answer yes or no, and the flag gives the decision.','দেখা কোনো গোলের কথা ভাবুন। হ্যাঁ বা না বলুন, পতাকা সিদ্ধান্ত জানাবে।']]:end==='off'?['off',['Offside','অফসাইড'],['The other team gets an indirect free kick from where the player got involved. There is normally no card.','খেলোয়াড় যেখানে খেলায় জড়িয়েছে, সেখান থেকে অন্য দল পরোক্ষ ফ্রি কিক পায়। সাধারণত কার্ড হয় না।']]:['on',['Play on','খেলা চলবে'],CHECKS[at][3]];
  out.className='ruling '+v[0];out.querySelector('.say').innerHTML=`<strong>${t(v[1])}</strong><p>${t(v[2])}</p>`;out.querySelector('button').hidden=!end&&!at;aim(!seen)};
 all.forEach((c,i)=>c.querySelectorAll('button').forEach(b=>b.onclick=()=>{
  const yes=+b.dataset.yes;c.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  at=i;end=yes===CHECKS[i][2]?'on':i===CHECKS.length-1?'off':null;if(!end)at++;
  show();all.slice(i+1).forEach(x=>x.querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',false)));
  /* on a phone the next check, or the answer, can be under the menu */
  const next=end?out:all[at],r=next.getBoundingClientRect();if(r.bottom>innerHeight-90)next.scrollIntoView({block:'center',behavior:Art.calm()?'auto':'smooth'})}));
 out.querySelector('button').onclick=()=>{at=0;end=null;show();all[0].querySelector('button').focus({preventScroll:true});if(!WIDE.matches)root.scrollIntoView({behavior:Art.calm()?'auto':'smooth'})};
 show();
 const ro=new ResizeObserver(()=>root.isConnected?S.t===1&&aim(true):ro.disconnect());ro.observe(root);
 const io=new IntersectionObserver(([e])=>{if(!root.isConnected)return io.disconnect();S.on=e.isIntersecting;if(S.on){if(!seen){seen=true;root.classList.add('in')}wake()}},{threshold:.15});io.observe(root)}
/* the parts of the page, always one tap away */
function bindParts(){
 const nav=$('.parts'),bar=$('.top'),fit=()=>nav.style.setProperty('--under',(getComputedStyle(bar).position==='sticky'?bar.offsetHeight:0)+'px'),links=[...nav.children],secs=links.map(b=>$('#'+b.dataset.part)),mark=b=>{if(b.hasAttribute('aria-current'))return;links.forEach(x=>x.toggleAttribute('aria-current',x===b));
  nav.scrollTo({left:b.offsetLeft-(nav.clientWidth-b.offsetWidth)/2,behavior:Art.calm()?'auto':'smooth'})};
 fit();new ResizeObserver((_,o)=>nav.isConnected?fit():o.disconnect()).observe(bar);
 links.forEach((b,i)=>b.onclick=()=>secs[i].scrollIntoView({behavior:Art.calm()?'auto':'smooth'}));
 const look=()=>{if(!nav.isConnected)return removeEventListener('scroll',look);const y=nav.getBoundingClientRect().bottom+innerHeight*.25,end=scrollY+innerHeight>=document.documentElement.scrollHeight-4;
  mark(links[end?links.length-1:Math.max(0,secs.findLastIndex(x=>x.getBoundingClientRect().top<=y))])};
 addEventListener('scroll',look,{passive:true});look()}
function offside(){
 const seg=(o,d)=>Object.entries(o).map(([k,v])=>`<button data-${d}="${k}">${t(v)}</button>`).join('');
 const part=(id,name)=>`<button data-part="${id}">${t(name)}</button>`,yn=i=>`<div class="yn"><button data-yes="1" aria-pressed="false">${t(['Yes','হ্যাঁ'])}</button><button data-yes="0" aria-pressed="false">${t(['No','না'])}</button></div>`;
 const why=[EXPLAIN.offside[0],...DET];
 $('#app').innerHTML=`<section class="band rule lay law-offside" id="o-watch"><div class="head"><h1>${t(['The offside rule','অফসাইডের নিয়ম'])}</h1><p class="oneline">${t(['You are offside if you are past the second-last defender when a team-mate passes, and you then join in.','সতীর্থ পাস দেওয়ার মুহূর্তে শেষ থেকে দ্বিতীয় ডিফেন্ডারকে পেরিয়ে থাকলে, আর তারপর খেলায় জড়ালে, আপনি অফসাইড।'])}</p><i class="tape" aria-hidden="true"></i></div>${film('offside')}</section>
 <nav class="parts" aria-label="${t(['Parts of this page','এই পাতার অংশ'])}">${part('o-watch',['Watch it','দেখুন'])}${part('o-check',['Three checks','তিনটি প্রশ্ন'])}${part('o-see',['Examples','উদাহরণ'])}${part('o-try',['Try it','নিজে করুন'])}${part('o-ask',['Questions','প্রশ্নোত্তর'])}</nav>
 <section class="band" id="o-check"><h2>${t(['Make the call in three checks','তিন প্রশ্নে সিদ্ধান্ত নিন'])}</h2>
 <div id="path"><ol class="checks"><i class="tape" aria-hidden="true"></i><i class="tape lit" aria-hidden="true"></i><i class="ball" aria-hidden="true"></i>${CHECKS.map((c,i)=>`<li class="check"><span class="node" aria-hidden="true">${num(i+1)}</span><div><h3>${t(c[0])}</h3><p>${t(c[1])}</p>${yn(i)}</div></li>`).join('')}</ol>
 <div class="ruling">${FLAG}<div class="say" aria-live="polite"></div><button hidden>${t(['Start again','আবার শুরু'])}</button></div></div></section>
 <section class="band" id="o-see"><div class="split"><div><h2>${t(['Offside or not?','অফসাইড, নাকি নয়?'])}</h2><p class="lead" id="ex-say"></p></div><div class="duo" role="group" aria-label="${t(['Examples','উদাহরণ'])}"><button data-ex="IN">${t(['Offside','অফসাইড'])}</button><button data-ex="OUT">${t(['Not offside','অফসাইড নয়'])}</button></div></div><div id="ex"></div></section>
 <section class="band" id="o-try"><h2>${t(['Move the players yourself','নিজে খেলোয়াড় সরিয়ে দেখুন'])}</h2><p class="lead">${t(['Drag anyone. In the red area, the marked attacker is in an offside position.','যে কাউকে টেনে সরান। লাল অংশে থাকলে চিহ্নিত আক্রমণকারী অফসাইড অবস্থানে।'])}</p>
 <div class="sim"><div id="stage"><div class="duo" role="group" aria-label="${t(['How to see it','কীভাবে দেখবেন'])}"><button data-see="flat" aria-pressed="true">${t(['Move the players','খেলোয়াড় সরান'])}</button><button data-see="deep" aria-pressed="false">${t(['Watch in 3D','৩ডি-তে দেখুন'])}</button></div><div class="flatview"><div id="field" class="field" role="group" aria-label="${t(['Offside pitch','অফসাইডের মাঠ'])}"><canvas aria-hidden="true"></canvas><span id="linelab"></span>${['t0','t1','t2','t3','a','b'].map(d=>`<button class="drag${d==='b'?' small':''}" data-d="${d}" aria-label="${d==='a'?t(['Attacker','আক্রমণকারী']):d==='b'?t(['Ball','বল']):d==='t0'?t(['Goalkeeper','গোলরক্ষক']):t(['Defender','ডিফেন্ডার'])+' '+num(d[1])}. ${t(['Drag, or use the arrow keys','টানুন, বা তীরচিহ্নের বোতাম চাপুন'])}"></button>`).join('')}</div><div class="key"><span><i style="background:var(--card)"></i>${t(['Attackers','আক্রমণকারী'])}</span><span><i style="background:#2246c4"></i>${t(['Defenders','ডিফেন্ডার'])}</span><span><i style="background:#f2549b"></i>${t(['Goalkeeper','গোলরক্ষক'])}</span></div></div><div class="deepview" hidden>${short('mine',[mine()],t(['Your set-up in 3D','আপনার সাজানো খেলা ৩ডি-তে']),'mine')}</div></div>
 <div class="ctl"><div class="call" id="call" aria-live="polite"></div>
 <button class="btn" id="play"></button>
 <fieldset><legend>${t(['Try a situation','একটি পরিস্থিতি দেখুন'])}</legend><div class="seg">${seg(Object.fromEntries(Object.entries(PRE).map(([k,v])=>[k,v[0]])),'pre')}</div></fieldset>
 <fieldset><legend>${t(['The ball comes from a','বল আসছে'])}</legend><div class="seg">${seg(SRC,'src')}</div></fieldset>
 <fieldset><legend>${t(['Then the attacker','তারপর আক্রমণকারী'])}</legend><div class="seg"><button data-go="1">${t(['Plays the ball','বল খেলে'])}</button><button data-go="0">${t(['Leaves it alone','বল ছেড়ে দেয়'])}</button></div></fieldset></div></div></section>
 ${checkCard()}
 <section class="band two tips"><div><h2>${t(['When you are watching','খেলা দেখার সময়'])}</h2>${li([
 ['Look at the defenders when the pass is hit, not when the attacker gets the ball.','আক্রমণকারী বল পাওয়ার সময় নয়, পাস দেওয়ার মুহূর্তে ডিফেন্ডারদের দেখুন।'],
 ['A late flag is normal. The assistant may wait to see how the attack ends.','দেরিতে পতাকা ওঠা স্বাভাবিক। আক্রমণের শেষ দেখতে সহকারী অপেক্ষা করতে পারেন।'],
 ['VAR can check offside before a goal.','গোলের আগের অফসাইড VAR দেখতে পারে।']])}</div>
 <div><h2>${t(['When you are playing','নিজে খেলার সময়'])}</h2>${li([
 ['Attacking: stay level with the second-last defender and start your run as the pass is hit.','আক্রমণে: শেষ থেকে দ্বিতীয় ডিফেন্ডারের সমান লাইনে থাকুন, পাস দেওয়ার মুহূর্তে দৌড় শুরু করুন।'],
 ['Caught offside? Leave the ball and keep out of your opponents’ way.','অফসাইডে পড়ে গেলে বল ছেড়ে দিন, প্রতিপক্ষের পথ থেকে সরে থাকুন।'],
 ['Defending: move up together. One defender left behind can keep everyone onside.','রক্ষণে: একসঙ্গে এগোন। একজন পেছনে থাকলে সবাই অনসাইড হয়ে যেতে পারে।'],
 ['Everyone: play until you hear the whistle.','সবার জন্য: বাঁশি না বাজা পর্যন্ত খেলুন।']])}</div></section>
 <section class="band" id="o-ask"><h2>${t(['Questions people ask','সবাই যা জানতে চায়'])}</h2><div class="list dt">${why.map(d=>`<details><summary>${t(d[0])}</summary><p>${t(d[1])}</p></details>`).join('')}</div><p class="src"><a href="${IF}offside/">${t(['Read the official wording of Law 11','আইন ১১-এর অফিসিয়াল ভাষা পড়ুন (ইংরেজি)'])}</a></p>
 <div class="finish"><div><h2>${t(['Ready to be the referee?','রেফারি হতে তৈরি?'])}</h2><p>${t(['Choose easy, medium or hard, and make the call.','সহজ, মাঝারি বা কঠিন বেছে নিন, তারপর সিদ্ধান্ত দিন।'])}</p></div><a class="btn go" href="#referee">${t(['Start the quiz','কুইজ শুরু করুন'])}</a></div></section>`;
 const show=k=>{$$('[data-ex]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ex===k));
  $('#ex-say').textContent=t(k==='IN'?['The ringed attacker is past the line. Each of these four actions is an offence.','বৃত্ত দেওয়া আক্রমণকারী লাইন পেরিয়ে আছে। এই চারটি কাজের প্রতিটিই অপরাধ।']:['The attacker is behind the defence in all four, and play still goes on.','চারটিতেই আক্রমণকারী রক্ষণের পেছনে, তবু খেলা চলবে।']);
  $('#ex').innerHTML=k==='IN'?ex(IN,'i',1):ex(OUT,'o',0)};
 show('IN');$$('[data-ex]').forEach(b=>b.onclick=()=>{if(b.getAttribute('aria-pressed')==='true')return;show(b.dataset.ex);start();if(!Art.calm())$('#ex').animate({opacity:[0,1],translate:[(b.dataset.ex==='IN'?-24:24)+'px 0','0 0']},{duration:280,easing:'cubic-bezier(.2,.9,.25,1)'})});
 $$('[data-see]').forEach(b=>b.onclick=()=>{const deep=b.dataset.see==='deep';$$('[data-see]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('.flatview').hidden=deep;$('.deepview').hidden=!deep;drawSim();if(deep)$('.mine')._film.go(0,!Art.calm())});
 mineKey=JSON.stringify([S,src,go]);start();bindSim();live($('#app'));$('#play').onclick=play;drawSim();bindPath();bindParts()}
/* ---------- Supabase ---------- */
const DB=(()=>{
 if(!SUPABASE_URL||!SUPABASE_KEY)return null;
 const ready=new Promise((ok,no)=>{const e=document.createElement('script');e.src='vendor/supabase-2.120.0.js';e.onload=()=>ok(supabase.createClient(SUPABASE_URL,SUPABASE_KEY));e.onerror=()=>no(Error('Supabase library did not load'));document.head.append(e)});
 ready.catch(()=>{});
 const must=({data,error})=>{if(error)throw error;return data};
 const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const two=(o,k)=>[esc(o[k+'_en']),esc(o[k+'_bn'])],pts=a=>a.map(p=>p.map(Number));
 const pic=o=>({us:pts(o.us),them:pts(o.them),path:pts(o.path),...(Number.isInteger(o.run)&&{run:o.run})}),LEVEL=['easy','medium','hard'];
 async function content(){
  const c=await ready,all=(t,cols)=>c.from(t).select(cols).order('sort_order').then(must);
  const [g,l,m,n,x,f,q,b]=await Promise.all([all('law_groups','*'),all('laws','*,law_facts(*)'),all('match_moments','*,match_moment_reasons(*),match_moment_laws(*)'),all('season_changes','*'),all('offside_examples','*'),all('offside_faqs','*'),all('quiz_questions','*'),all('quiz_bank','*').catch(()=>[])]);
  if(![g,l,m,n,x,f,q].every(a=>a.length))throw Error('Some content is missing from the database');
  const by=(a,b)=>a.sort_order-b.sort_order,facts=a=>a.sort(by).map(r=>two(r,'text'));
  const ex=b=>x.filter(e=>e.is_offence===b).map(e=>({t:two(e,'title'),p:two(e,'text'),...pic(e.scene)}));
  return{
   LAW:Object.fromEntries(l.map(r=>[r.slug,{n:r.law_number??'VAR',u:esc(r.official_slug),t:two(r,'title'),k:r.keywords,f:facts(r.law_facts)}])),
   GROUPS:g.map(r=>[two(r,'title'),l.filter(w=>w.group_id===r.id).map(w=>w.slug).join(' ')]),
   Q:m.map(r=>({t:two(r,'title'),k:r.keywords,f:facts(r.match_moment_reasons),r:r.match_moment_laws.sort(by).map(w=>w.law_slug)})),
   NEW:n.map(r=>[r.figure,two(r,'unit'),two(r,'text')]),IN:ex(true),OUT:ex(false),
   QUIZ:q.map(r=>({id:r.slug,lv:LEVEL.indexOf(r.level),line:+r.show_line,off:+r.is_offside,t:two(r,'question'),a:two(r,'explanation'),...pic(r.scene)})),
   BANK:b.map(r=>({id:r.slug,lv:LEVEL.indexOf(r.level),law:r.law_slug,k:r.kind,ok:r.answer,t:two(r,'question'),a:two(r,'explanation'),o:r.options.map(o=>o.map(esc))})),
   DET:f.map(r=>[two(r,'question'),two(r,'answer')])}}
 /* Without an account, the first save creates a private anonymous one on their device. */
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
   once(j.n===undefined?await c.from('quiz_answers').insert({attempt_id:j.a,question_slug:j.q,called_offside:j.off})
    :await c.from('quiz_bank_answers').insert({attempt_id:j.a,question_slug:j.q,picked:j.n}))}};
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
 /* public rows, read directly: no login needed, so nothing waits for the account */
 async function read(path){
  const stop=new AbortController(),late=setTimeout(()=>stop.abort(),12e3);
  try{
   const r=await fetch(SUPABASE_URL+'/rest/v1/'+path,{headers:{apikey:SUPABASE_KEY},signal:stop.signal,cache:'no-store'}),data=await r.json();
   if(!r.ok)throw Object.assign(Error(data.message||'Answer '+r.status),{code:data.code});return data}
  finally{clearTimeout(late)}}
 return{content,read,client:()=>ready,
  /* Without an account, a visitor may already have answers. A new account keeps them, because it is the same visitor. */
  signup:(email,password,data,emailRedirectTo)=>hold(async c=>{
   const{session}=must(await c.auth.getSession());
   if(session?.user.is_anonymous){
    const{user}=must(await c.auth.updateUser({email,password,data},{emailRedirectTo}));
    if(user.is_anonymous)return{done:false};
    const r=must(await c.auth.refreshSession());who=null;return{done:true,user:r.user}}
   const r=must(await c.auth.signUp({email,password,options:{data,emailRedirectTo}}));who=null;return{done:!!r.session,user:r.user}}),
  /* Logging in to an existing account, with the password or a code from a reset email, copies those answers over, then deletes the visitor they came from. */
  login:(email,password,code)=>hold(async c=>{
   const{session:old}=must(await c.auth.getSession()),guest=old?.user.is_anonymous;
   const had=guest?must(await c.from('quiz_answers').select('attempt_id,question_slug,called_offside').order('answered_at')):[];
   const{user}=must(await(code?c.auth.verifyOtp({email,token:code,type:'recovery'}):c.auth.signInWithPassword({email,password})));
   const ids={},fresh=a=>ids[a]??=crypto.randomUUID();
   box=[...had.map(r=>({k:'answer',a:fresh(r.attempt_id),q:r.question_slug,off:r.called_offside})),...box.map(j=>j.a?{...j,a:fresh(j.a)}:j)];keep();
   if(attempt)attempt=fresh(attempt);who=null;made.clear();
   if(guest)supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'offside-old'},global:{headers:{Authorization:'Bearer '+old.access_token}}}).rpc('delete_my_data').then(({error})=>error&&console.warn('Old visitor not deleted:',error.message));
   return user}),
  async logout(){flush();return hold(async c=>{await c.auth.signOut({scope:'local'});who=null;attempt=null;made.clear()})},
  async score(){
   flush();await idle();const r=must(await(await ready).from('quiz_scores').select('answered,correct'));
   return{answered:r.reduce((n,x)=>n+x.answered,0),correct:r.reduce((n,x)=>n+x.correct,0)}},
  /* The game's leaderboard, for people with an account. See supabase/12_leaderboard.sql. */
  board:async(fn,args)=>must(await(await ready).rpc('board_'+fn,args)),
  /* The database knows the rude words. If it cannot answer, the name is allowed here and the leaderboard still hides it. See supabase/13_safe_names.sql. */
  async nameOk(name){try{return must(await(await ready).rpc('name_ok',{name}))!==false}catch(e){console.warn('Name not checked:',e.message);return true}},
  /* Two-player game rooms. See supabase/05_rooms.sql. */
  async room(fn,args){
   for(let again=0;;again++){
    try{await visitor();return must(await(await ready).rpc('room_'+fn,args))}
    catch(e){if(e.code!=='23503'||again)throw e;who=null;await(await ready).auth.signOut({scope:'local'})}}}, // that visitor was deleted
  language:v=>save({k:'language',v}),
  newAttempt(){attempt=null},
  answer(q,off){save({k:'answer',a:attempt??=crypto.randomUUID(),q,off})},
  /* a written question: n is the number of the choice */
  pick(q,n){save({k:'answer',a:attempt??=crypto.randomUUID(),q,n})},
  /* which questions this person has answered before, on any device, oldest first */
  async answered(){
   const c=await ready,get=f=>c.from(f).select('question_slug,answered_at').order('answered_at',{ascending:false}).limit(1000).then(must);
   return(await Promise.all([get('quiz_answers'),get('quiz_bank_answers')])).flat().map(r=>[r.question_slug,Date.parse(r.answered_at)]).sort((a,b)=>a[1]-b[1])},
  async forget(){
   const c=await ready,{session}=must(await c.auth.getSession());
   if(session){must(await c.rpc('delete_my_data'));await c.auth.signOut({scope:'local'})}
   box=[];keep();who=null;attempt=null;made.clear()}}
})();
let fresh=null;
function useFresh(){if(!fresh||ans.length)return;({LAW,GROUPS,Q,NEW,IN,OUT,QUIZ,DET}=fresh);if(fresh.BANK?.length)BANK=fresh.BANK;fresh=null;IDX=buildIndex()}
/* ---------- shell ---------- */
const Seven=SevenWins({$,t,num,panel,toast,img,DB,me:()=>Account.id(),join:to=>Account.visit(to)});
const Account=OffsideAccount({$,t,num,panel,toast,DB,render:top=>render(top),forget:()=>DO.forget()});
const Scores=OffsideMatches({$,t,num,DB,toast,bn:()=>L});
const Check=OffsideCheck({$,$$,t,num,toast,bn:()=>L});
const Ask=OffsideAsk({$,$$,t,num,to,lawName,wide:()=>WIDE.matches,calm:()=>Art.calm(),data:()=>({LAW,Q,NEW,DET,ALSO,OPTIONAL,EXPLAIN})});
const Tactics=OffsideTactics({$,$$,t,reel,REELS});
const PAGES={home:[home,['Home','হোম'],'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M12 5v14M3 9.5h3v5H3M21 9.5h-3v5h3"/><circle cx="12" cy="12" r="2.2"/>'],
rules:[rules,['Rules','নিয়ম'],'<path d="M12 6.5C10 5 7 4.5 3 4.8V18c4-.3 7 .2 9 1.7 2-1.5 5-2 9-1.7V4.8c-4-.3-7 .2-9 1.7zM12 6.5v13.2"/>'],
offside:[offside,['Offside 01','অফসাইড ০১'],'<path d="M6 3v18M6 4h13v9H6M12.5 4v9M6 8.5h13"/>'],
/* the quiz is for people who are logged in. It opens from the menu at the top right, not the main bar */
referee:[()=>Account.in()?referee():Account.gate(),['Quiz','কুইজ'],'<circle cx="9" cy="14" r="5.5"/><circle cx="9" cy="14" r="1.5"/><path d="M9 8.5h12v4h-6.7M12 5.5V3M8 5.5L7 3.5"/>'],
game:[()=>Seven.page(),['Game','খেলা'],'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.5H3.8c0 3.4 1.3 5 3.6 5.3M17 5.5h3.2c0 3.4-1.3 5-3.6 5.3M12 14v3.5M8 20h8M9.5 17.5h5"/>'],
news:[news,['New','নতুন']],
/* opens from the Match scores card on Home */
matches:[Scores.page],
/* every match has its own address, such as #match-560716 */
match:[Scores.match],
/* opens from Home, the offside page and the New page */
check:[Check.page],
/* opens from the button on the rule pages, and from the search */
ask:[Ask.page],
/* every rule has its own address, such as #law-corner */
law:[law],
/* opens from Home and the rules page. Every tactic has its own address, such as #tactic-counter */
tactics:[()=>Tactics.list()],tactic:[()=>{Tactics.topic();start()}],
/* no icon: these open from the account button, not the menu */
login:[Account.login],signup:[Account.signup],password:[Account.password],account:[Account.account]};
const page=()=>{const p=location.hash.slice(1);if(p.startsWith('law-')&&Object.hasOwn(LAW,p.slice(4)))return'law';if(p.startsWith('tactic-')&&Object.hasOwn(TACTICS,p.slice(7)))return'tactic';if(/^match-\d+$/.test(p))return'match';return p!=='law'&&p!=='match'&&p!=='tactic'&& Object.hasOwn(PAGES,p)?p:'home'};
let was='home';
function render(top){
 reset();useFresh();document.documentElement.lang=L?'bn':'en';
 $('#brand').innerHTML=`<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M3 2v24" stroke="#fff5ef" stroke-width="2.4" stroke-linecap="round"/><path d="M4 3h9v7H4zM13 10h9v7h-9z" fill="#d42a20"/><path d="M13 3h9v7h-9zM4 10h9v7H4z" fill="#fff"/></svg>${t(['Offside','অফসাইড'])}`;
 $('#lang-en').setAttribute('aria-pressed',!L);$('#lang-bn').setAttribute('aria-pressed',!!L);
 $('#foot').innerHTML=`<p>${t(['A plain-language guide with original drawings, based on the Laws of the Game 2026/27. It is not an official publication. In a match, the official text and the referee decide.','ফুটবলের আইন ২০২৬/২৭ অবলম্বনে সহজ ভাষার গাইড, ছবিগুলো নিজস্ব। এটি অফিসিয়াল প্রকাশনা নয়। ম্যাচে অফিসিয়াল নিয়ম ও রেফারির সিদ্ধান্তই চলবে।'])}</p><p><a href="https://www.theifab.com/documents">${t(['Official rule books, this season and past years (IFAB)','অফিসিয়াল নিয়মের বই, এই মৌসুম ও আগের বছরগুলো (IFAB)'])}</a></p><div class="links"><a href="privacy.html">${t(['Privacy','গোপনীয়তা'])}</a><button data-do="forget">${t(['Delete my saved data','আমার সংরক্ষিত তথ্য মুছুন'])}</button></div><p class="credit">Football data provided by the Football-Data.org API. Lineups and match stats: Highlightly.</p>`;
 $('#nav').setAttribute('aria-label',t(['Main menu','মূল মেনু']));
 if($('#nav').dataset.lang!==String(L)){$('#nav').dataset.lang=L;$('#nav').innerHTML='<b aria-hidden="true"></b>'+Object.entries(PAGES).filter(([k,p])=>p[2]&&k!=='referee').map(([k,p])=>`<a href="#${k}" data-tab="${k}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${p[2]}</svg></i><span>${t(p[1])}</span></a>`).join('')}
 tabs();
 Account.button();$('#more').setAttribute('aria-label',t(['All features and language','সব ফিচার ও ভাষা']));$('#foot').hidden=page()!=='home';
 {const a=$('#askref');a.hidden=!['rules','offside','law','news'].includes(page());a.innerHTML=BUBBLE+`<span>${t(['Ask the referee','রেফারিকে জিজ্ঞাসা'])}</span>`}
 PAGES[page()][0]();{const h=$('#app h1');h.tabIndex=-1;$('#where').textContent=h.textContent;document.title=page()==='home'?t(['Offside: football rules made simple','অফসাইড: সহজ ভাষায় ফুটবলের নিয়ম']):h.textContent+' | '+t(['Offside','অফসাইড']);if(top)h.focus({preventScroll:true})}past();
 if(top){scrollTo(0,0);if(!Art.calm()){const o=Object.keys(PAGES),d=Math.sign(o.indexOf(page())-o.indexOf(was));$('#app').animate({opacity:[0,1],translate:[`${d*26}px 0`,'0 0']},{duration:280,easing:'cubic-bezier(.2,.9,.25,1)'})}}
 Ask.land();was=page()}
/* marks the open page in the menu and slides the white marker to it */
const TAB={news:'home',matches:'home',match:'home',law:'rules',ask:'rules',tactics:'rules',tactic:'rules',check:'offside'};
function tabs(){
 const k=TAB[page()]||page();$$('#nav a').forEach(a=>{if(a.dataset.tab===k)a.setAttribute('aria-current',k===page()?'page':'true');else a.removeAttribute('aria-current')});
 const i=$('#nav [aria-current] i'),b=$('#nav b');b.hidden=!i;if(!i)return;
 const r=i.getBoundingClientRect(),n=$('#nav').getBoundingClientRect(),box=WIDE.matches?i.parentNode.getBoundingClientRect():r;
 b.style.width=box.width+'px';b.style.height=box.height+'px';b.style.translate=`${box.left-n.left}px ${box.top-n.top}px`;
 if(!b.classList.contains('on'))requestAnimationFrame(()=>requestAnimationFrame(()=>b.classList.add('on')))}
addEventListener('resize',()=>tabs());document.fonts?.ready.then(()=>tabs());
/* once the page title scrolls away, the app bar shows it */
function past(){$('.top').classList.toggle('past',page()!=='home'&&$('#app h1').getBoundingClientRect().bottom<$('.top').offsetHeight)}
addEventListener('scroll',past,{passive:true});
/* iPhones ignore the no-zoom setting of the page, so the pinch is stopped here. The pictures that zoom listen to the fingers themselves */
for(const n of['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
addEventListener('hashchange',()=>{for(const d of[$('#dlg'),$('#menu')])d.open&&d.close();render(1);if(spot)toSpot()});
/* ---------- the menu at the top right: everything in the app, like a table of contents ---------- */
const MENU=[
 [['Learn the rules','নিয়ম শিখুন'],[
  ['rules',['All the rules','সব নিয়ম'],PAGES.rules[2]],
  ['offside',['The offside rule','অফসাইডের নিয়ম'],PAGES.offside[2]],
  ['tactics',['Tactics','কৌশল'],'<circle cx="6" cy="17.5" r="2.5"/><path d="M15.5 4.5l5 5M20.5 4.5l-5 5M8.5 16c5-.5 7-2.5 8-5"/>'],
  ['ask',['Ask the referee','রেফারিকে জিজ্ঞাসা করুন'],'<path d="M4 5h16v11h-8.5L7 20v-4H4zM8 9.3h8M8 12.3h5"/>'],
  ['home',['What just happened?','এইমাত্র কী হলো?'],'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.7 2.3c-.8.4-1.2.9-1.2 1.8M12 16.6v.1"/>','by-moment'],
  ['home',['Find a rule on the pitch','মাঠে নিয়ম খুঁজুন'],PAGES.home[2],'by-pitch'],
  ['news',['New this season','এই মৌসুমে নতুন'],'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>']]],
 [['Play','খেলুন'],[
  ['referee',['Referee quiz','রেফারি কুইজ'],PAGES.referee[2]],
  ['game',['Win all seven','সাতে সাত'],PAGES.game[2]]]],
 [['Real matches','আসল ম্যাচ'],[
  ['matches',['Scores and tables','স্কোর ও টেবিল'],'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14M7.5 9.5v5M16.5 9.5v5"/>'],
  ['check',['Offside video check','অফসাইড ভিডিও চেক'],'<rect x="3" y="6" width="12.5" height="12" rx="2"/><path d="M15.5 10.8L21 7.5v9l-5.5-3.3"/>']]]];
/* a part of Home to go to once Home is open */
let spot='';
function toSpot(){const e=$('#'+spot);spot='';if(!e)return;const h=e.querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});scrollTo({top:e.getBoundingClientRect().top+scrollY-$('.top').offsetHeight,behavior:'instant'})}
function fill(){
 const now=location.hash.slice(1)||'home',my=Account.in();
 const row=([k,n,i,s])=>`<li><a href="#${k}"${s?` data-spot="${s}"`:k===now?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg><span>${t(n)}</span></a></li>`;
 $('#menu-t').textContent=t(['All features','সব ফিচার']);$('#menu-n').setAttribute('aria-label',t(['All features','সব ফিচার']));$('#menu-x').setAttribute('aria-label',t(['Close','বন্ধ করুন']));
 $('#menu-n').innerHTML=`${[...MENU,[['You','আপনি'],[[my?'account':'login',my?['Your account','আপনার অ্যাকাউন্ট']:['Log in','লগ ইন'],'<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>']]]].map(([h,l])=>`<h3>${t(h)}</h3><ul>${l.map(row).join('')}</ul>`).join('')}`;
}
function menu(){
 const d=$('#menu'),top=$('.top').getBoundingClientRect().bottom;fill();
 d.style.setProperty('--top',Math.max(0,top)+'px');d.showModal();d.scrollTop=0}
$('#more').onclick=menu;
$('#menu').addEventListener('click',e=>{
 const a=e.target.closest('a');if(a){
  $('#menu').close();spot=a.dataset.spot||'';
  if(a.hash.slice(1)===(location.hash.slice(1)||'home')){e.preventDefault();if(spot)toSpot();else scrollTo(0,0)}}
 else if(e.target===$('#menu')||e.target.closest('#menu-x'))$('#menu').close()});
for(const [i,k] of['en','bn'].entries())$('#lang-'+k).onclick=()=>{const s=$('#find')?.value,y=scrollY;L=i;try{localStorage.setItem('rules-lang',k)}catch{}DB?.language(k);render();fill();if(s&&$('#find')){$('#find').value=s;search()}scrollTo(0,y)};
$('#brand').onclick=()=>{location.hash='';scrollTo(0,0)};
$('#dlg').addEventListener('click',e=>{if(e.target===$('#dlg'))$('#dlg').close()});
/* pull the sheet down by its top edge to close it */
{const d=$('#dlg');let y0=null,y=0;
d.addEventListener('pointerdown',e=>{if(e.target.closest('.bar')&&!e.target.closest('button')&&innerWidth<700){y0=e.clientY;y=0;d.setPointerCapture(e.pointerId);d.classList.add('held')}});
d.addEventListener('pointermove',e=>{if(y0!==null){y=Math.max(0,e.clientY-y0);d.style.setProperty('--y',y+'px')}});
for(const n of['pointerup','pointercancel'])d.addEventListener(n,()=>{if(y0===null)return;y0=null;d.classList.remove('held');d.style.removeProperty('--y');if(y>90&&n==='pointerup')d.close()})}
/* tapping the tab you are on goes back to the top, as in a phone app */
$('#nav').addEventListener('click',e=>{if(e.target.closest('[aria-current=page]')){e.preventDefault();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.again){SCENES.has(d.again)&&b.previousElementSibling._stage?.restart();return}
 if('toask'in d){Ask.ask($('#find').value);location.hash='ask'}
 else if(d.law)location.hash=to(d.law).slice(1);
 else if(d.q)sheet(Q[d.q]);
 else if(d.pre){reset();load(d.pre);src='pass';drawSim()}
 else if(d.src){reset();src=d.src;if(shown)shown.b=[...ballPos()];drawSim()}
 else if(d.go){reset();go=+d.go;drawSim()}
 else if(d.do)DO[d.do]();
 else if(d.quiz){if(d.quiz==='next')qi++;else if(d.quiz==='levels')level(null);else if(d.quiz[0]==='l')level(+d.quiz[1]);else{const q=asked[qi];if(ans[qi]!==undefined)return;if(q.o){ans[qi]=+d.quiz.slice(1);DB?.pick(q.id,ans[qi])}else{ans[qi]=+d.quiz;DB?.answer(q.id,!!ans[qi])}Account.fresh()}quiz();$('#quiz .btn:not(:disabled),#quiz .level')?.focus({preventScroll:true});if(ans[qi]===undefined)scrollTo(0,0);else $('#quiz .btn:not(:disabled)').scrollIntoView({block:'nearest'})}});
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
  try{if(!DB)throw Error('No database');await DB.forget();Seven.forget();Had.forget();level(null);$('#dlg').close();Account.forget();toast(['Your saved data is deleted.','আপনার সংরক্ষিত তথ্য মুছে গেছে।'])}
  catch(e){console.warn(e.message);$('#dlg').close();toast(['Could not delete it. Check your internet and try again.','মোছা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'])}}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;installCard()});
addEventListener('appinstalled',()=>{ask=null;installCard()});
addEventListener('offline',()=>toast(Account.in()?['You are offline. The rules, quiz and game still work.','আপনি অফলাইনে আছেন। নিয়ম, কুইজ ও খেলা চলবে।']:['You are offline. The rules and the game still work.','আপনি অফলাইনে আছেন। নিয়ম ও খেলা চলবে।']));
if('serviceWorker'in navigator){
 const sw=navigator.serviceWorker;let had=!!sw.controller,used=false;
 for(const n of['pointerdown','keydown'])addEventListener(n,()=>used=true,{once:true,capture:true});
 sw.addEventListener('controllerchange',()=>{if(had)location.reload();had=true});
 sw.register('sw.js').then(r=>{
  /* nobody has touched the app yet, or it is out of sight on a page with nothing to lose: change over at once. Otherwise ask */
  const update=()=>r.waiting?.postMessage('update'),safe=()=>['home','rules','offside','law','news'].includes(page())&&!$('#dlg').open&&!$('#menu').open;
  const offer=()=>{if(!r.waiting||!sw.controller)return;if(!used||document.visibilityState==='hidden'&&safe())return update();toast(['A new version is ready.','নতুন সংস্করণ এসেছে।'],['Update','আপডেট'],update)};
  offer();r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')offer()})});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update().catch(()=>{});else if(safe()&&sw.controller)update()})
 }).catch(e=>console.warn('Offline mode is not available:',e.message))}
render();
/* New content shows at once on an untouched list page, otherwise at the next page change. */
DB?.content().then(d=>{try{localStorage.setItem('rules-content',JSON.stringify({v:1,...d}))}catch{}fresh=d;if(['home','rules','news'].includes(page())&&!$('#find')?.value&&!$('#dlg').open&&!$('#app').contains(document.activeElement)){const y=scrollY;render();scrollTo(0,y)}}).catch(e=>console.warn('Using the built-in rules:',e.message));
}
