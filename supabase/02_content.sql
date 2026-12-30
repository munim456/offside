-- Football rules app: content (English and Bangla). Load once, after 01_schema.sql.

insert into public.law_groups (id, title_en, title_bn, sort_order) values
(1, 'Before the match', 'ম্যাচের আগে', 1),
(2, 'Who decides', 'সিদ্ধান্ত কার', 2),
(3, 'Playing and scoring', 'খেলা ও গোল', 3),
(4, 'Offside', 'অফসাইড', 4),
(5, 'Fouls and what follows', 'ফাউল ও তার ফল', 5),
(6, 'When the ball goes out', 'বল বাইরে গেলে', 6);

insert into public.laws (slug, law_number, group_id, title_en, title_bn, keywords, official_slug, sort_order) values
('field', 1, 1, 'The pitch', 'মাঠ', 'field goal size line area ground গোলপোস্ট দাগ', 'the-field-of-play', 1),
('ball', 2, 1, 'The ball', 'বল', 'size weight pressure burst ওজন', 'the-ball', 2),
('players', 3, 1, 'Players and substitutes', 'খেলোয়াড় ও বদলি', 'team eleven sub change goalkeeper দল বদল', 'the-players', 3),
('kit', 4, 1, 'Kit', 'পোশাক ও সরঞ্জাম', 'shirt boots shinguard jersey জার্সি বুট', 'the-players-equipment', 4),
('referee', 5, 2, 'The referee', 'রেফারি', 'decision advantage whistle injury সিদ্ধান্ত অ্যাডভান্টেজ', 'the-referee', 5),
('officials', 6, 2, 'Assistant referees', 'সহকারী রেফারি', 'linesman flag fourth official লাইন্সম্যান পতাকা', 'the-other-match-officials', 6),
('var', null, 2, 'Video review (VAR)', 'ভিডিও রিভিউ (VAR)', 'video replay screen ভার', 'video-assistant-referee-var-protocol', 7),
('time', 7, 3, 'Match time', 'ম্যাচের সময়', '90 minutes half stoppage added injury time সময় বিরতি', 'the-duration-of-the-match', 8),
('kickoff', 8, 3, 'Kick-off and dropped ball', 'কিক-অফ ও ড্রপ বল', 'start coin toss centre শুরু টস', 'the-start-and-restart-of-play', 9),
('inout', 9, 3, 'Ball in or out', 'বল মাঠের ভেতরে না বাইরে', 'line crossed out post লাইন', 'the-ball-in-and-out-of-play', 10),
('goal', 10, 3, 'Goals and shoot-outs', 'গোল ও টাইব্রেকার', 'score win draw extra time penalties টাইব্রেকার জয় ড্র', 'determining-the-outcome-of-a-match', 11),
('offside', 11, 4, 'Offside', 'অফসাইড', 'line flag position অফ সাইড', 'offside', 12),
('fouls', 12, 5, 'Fouls and cards', 'ফাউল ও কার্ড', 'yellow red handball tackle dogso হ্যান্ডবল হলুদ লাল ট্যাকল', 'fouls-and-misconduct', 13),
('freekick', 13, 5, 'Free kicks', 'ফ্রি কিক', 'direct indirect wall সরাসরি পরোক্ষ দেয়াল', 'free-kicks', 14),
('penalty', 14, 5, 'Penalty kick', 'পেনাল্টি কিক', 'spot kick keeper পেনাল্টি', 'the-penalty-kick', 15),
('throwin', 15, 6, 'Throw-in', 'থ্রো-ইন', 'throw sideline hands টাচলাইন', 'the-throw-in', 16),
('goalkick', 16, 6, 'Goal kick', 'গোল কিক', 'keeper restart গোলকিক', 'the-goal-kick', 17),
('corner', 17, 6, 'Corner kick', 'কর্নার কিক', 'flag কর্নার', 'the-corner-kick', 18);

insert into public.law_facts (law_slug, text_en, text_bn, sort_order) values
('field', 'The pitch is a rectangle, 90 to 120 m long and 45 to 90 m wide. International matches use a narrower range.', 'মাঠ আয়তাকার। দৈর্ঘ্য ৯০ থেকে ১২০ মিটার, প্রস্থ ৪৫ থেকে ৯০ মিটার। আন্তর্জাতিক ম্যাচে মাপের সীমা আরও নির্দিষ্ট।', 1),
('field', 'The goal is 7.32 m wide and 2.44 m high.', 'গোলপোস্ট ৭.৩২ মিটার চওড়া ও ২.৪৪ মিটার উঁচু।', 2),
('field', 'A line is part of the area it marks, so a foul on the penalty area line counts as inside.', 'দাগ তার ঘেরা জায়গারই অংশ। তাই পেনাল্টি এরিয়ার দাগের ওপর ফাউল মানে ভেতরেই ফাউল।', 3),
('ball', 'It must be round, 68 to 70 cm around, and weigh 410 to 450 g at the start of the match.', 'বল গোল হতে হবে, পরিধি ৬৮ থেকে ৭০ সেন্টিমিটার, আর ম্যাচের শুরুতে ওজন ৪১০ থেকে ৪৫০ গ্রাম।', 1),
('ball', 'If the ball bursts during play, the referee stops the game and drops a ball to start again.', 'খেলা চলার সময় বল ফেটে গেলে রেফারি খেলা থামিয়ে ড্রপ বল দিয়ে আবার শুরু করেন।', 2),
('players', 'Each team has at most 11 players, and one must be the goalkeeper. A match cannot start or continue if a team has fewer than seven.', 'প্রতি দলে সর্বোচ্চ ১১ জন, তাদের একজন গোলরক্ষক। কোনো দলে সাতজনের কম হলে ম্যাচ শুরু করা বা চালানো যায় না।', 1),
('players', 'Official competitions may allow up to five substitutes.', 'অফিসিয়াল প্রতিযোগিতায় সর্বোচ্চ পাঁচজন বদলি নামানোর অনুমতি থাকতে পারে।', 2),
('players', 'A player being replaced has 10 seconds to leave. If they are late, the substitute must wait at least one minute, then until the next stoppage.', 'যাকে তুলে নেওয়া হচ্ছে তাকে ১০ সেকেন্ডের মধ্যে মাঠ ছাড়তে হবে। দেরি হলে বদলি খেলোয়াড়কে অন্তত এক মিনিট, তারপর খেলা থামা পর্যন্ত অপেক্ষা করতে হয়।', 3),
('kit', 'Every player needs a shirt with sleeves, shorts, socks, shinguards and footwear.', 'প্রত্যেক খেলোয়াড়ের হাতাওয়ালা জার্সি, শর্টস, মোজা, শিনগার্ড ও জুতা লাগবে।', 1),
('kit', 'Nothing a player wears may be dangerous. Taping over a dangerous item does not make it allowed.', 'বিপজ্জনক কিছু পরা যাবে না। টেপ দিয়ে ঢাকলেও বিপজ্জনক জিনিস বৈধ হয় না।', 2),
('referee', 'The referee''s decisions on what happened in play are final.', 'খেলার ঘটনা নিয়ে রেফারির সিদ্ধান্তই চূড়ান্ত।', 1),
('referee', 'After a foul, the referee can let play go on if that helps the team that was fouled. This is called advantage.', 'ফাউলের পরেও খেলা চললে যদি ফাউলের শিকার দলের লাভ হয়, রেফারি খেলা চালিয়ে যেতে দিতে পারেন। একে বলে অ্যাডভান্টেজ।', 2),
('referee', 'A player whose injury stops play usually has to leave, and can return one minute after the restart. There are exceptions, such as an injured goalkeeper.', 'যার চোটে খেলা থামে তাকে সাধারণত মাঠ ছাড়তে হয়, খেলা আবার শুরুর এক মিনিট পর সে ফিরতে পারে। ব্যতিক্রমও আছে, যেমন আহত গোলরক্ষক।', 3),
('officials', 'Two assistants with flags signal when the ball is out, who gets the restart, and offside.', 'পতাকা হাতে দুজন সহকারী জানান বল কখন বাইরে গেছে, কোন দল বল পাবে এবং অফসাইড হয়েছে কি না।', 1),
('officials', 'The fourth official manages substitutions and shows the minimum added time.', 'চতুর্থ অফিসিয়াল বদলি সামলান এবং ন্যূনতম যোগ করা সময় দেখান।', 2),
('officials', 'They advise. The referee makes the final decision.', 'তাঁরা সাহায্য করেন, চূড়ান্ত সিদ্ধান্ত রেফারির।', 3),
('var', 'VAR steps in only for a clear and obvious error or a serious missed incident.', 'শুধু স্পষ্ট ভুল বা চোখ এড়িয়ে যাওয়া গুরুতর ঘটনায় VAR সাহায্য করে।', 1),
('var', 'It covers goals, penalties, direct red cards, a red card from a clearly wrong second yellow, and a card shown to the wrong player.', 'এর আওতায় আছে গোল, পেনাল্টি, সরাসরি লাল কার্ড, স্পষ্ট ভুল দ্বিতীয় হলুদ থেকে লাল কার্ড, আর ভুল খেলোয়াড়কে দেখানো কার্ড।', 2),
('var', 'A competition may also choose to check a clearly wrong corner, if that does not delay the restart.', 'প্রতিযোগিতা চাইলে স্পষ্ট ভুল কর্নারও দেখা যায়, যদি তাতে খেলা শুরু হতে দেরি না হয়।', 3),
('time', 'A match has two halves of 45 minutes, with a break of up to 15 minutes.', '৪৫ মিনিট করে দুই অর্ধ, মাঝে সর্বোচ্চ ১৫ মিনিটের বিরতি।', 1),
('time', 'The referee adds time for substitutions, injuries, VAR checks, celebrations and other delays.', 'বদলি, চোট, VAR, উদ্‌যাপন ও অন্য দেরির জন্য রেফারি বাড়তি সময় যোগ করেন।', 2),
('time', 'The board shows the minimum added time. The referee may play more, but not less.', 'বোর্ডে দেখানো সময়টা ন্যূনতম। রেফারি তা বাড়াতে পারেন, কমাতে পারেন না।', 3),
('kickoff', 'The team that wins the coin toss chooses a goal to attack or takes the kick-off.', 'টসজয়ী দল কোন গোলে আক্রমণ করবে তা বেছে নেয়, অথবা কিক-অফ নেয়।', 1),
('kickoff', 'Everyone except the kicker must be in their own half. Opponents stay 9.15 m from the ball.', 'যে কিক নেবে সে ছাড়া সবাই নিজের অর্ধে থাকবে। প্রতিপক্ষ বল থেকে ৯.১৫ মিটার দূরে থাকবে।', 2),
('kickoff', 'You can score directly from a kick-off, but only against the other team.', 'কিক-অফ থেকে সরাসরি গোল করা যায়, তবে শুধু প্রতিপক্ষের জালে।', 3),
('inout', 'The ball is out only when all of it has crossed the line, on the ground or in the air.', 'মাটিতে বা শূন্যে, পুরো বল দাগ পার হলে তবেই বল বাইরে।', 1),
('inout', 'If it bounces back off a post, the crossbar or a corner flag and stays on the pitch, play goes on.', 'পোস্ট, ক্রসবার বা কর্নার পতাকায় লেগে মাঠেই থাকলে খেলা চলবে।', 2),
('goal', 'It is a goal when all of the ball crosses the line between the posts and under the bar, and the scoring team has committed no offence.', 'দুই পোস্টের মাঝে ও বারের নিচ দিয়ে পুরো বল গোললাইন পার হলে গোল, যদি গোল করা দল কোনো অপরাধ না করে থাকে।', 1),
('goal', 'In a shoot-out each team takes five kicks. It ends early if one team cannot catch up.', 'টাইব্রেকারে প্রতি দল পাঁচটি কিক নেয়। এক দলের আর সমতায় ফেরার সুযোগ না থাকলে আগেই শেষ হয়।', 2),
('goal', 'If the scores are still level, the teams keep going, one kick each, until one is ahead.', 'তবু সমান থাকলে একটি করে কিক চলতে থাকে, যতক্ষণ না এক দল এগিয়ে যায়।', 3),
('offside', 'A player can be penalised if they are closer to the goal line than the ball and the second-last opponent when a team-mate plays the ball, and they then get involved.', 'সতীর্থ বল খেলার মুহূর্তে কেউ বল ও শেষ থেকে দ্বিতীয় প্রতিপক্ষের চেয়ে গোললাইনের কাছে থাকলে এবং তারপর খেলায় জড়ালে অফসাইড হতে পারে।', 1),
('fouls', 'Careless challenge: a foul, no card. Reckless, ignoring the danger: yellow card. Far too much force: red card.', 'অসতর্ক চ্যালেঞ্জ ফাউল, কার্ড নেই। বেপরোয়া হলে হলুদ কার্ড। অতিরিক্ত শক্তি ব্যবহার করলে লাল কার্ড।', 1),
('fouls', 'Not every touch of the hand is handball. It is an offence if it is deliberate, if the arm makes the body unnaturally bigger, or if the player scores with it or straight after it.', 'হাতে বল লাগলেই হ্যান্ডবল নয়। ইচ্ছাকৃত হলে, হাত শরীরকে অস্বাভাবিকভাবে বড় করলে, কিংবা হাতে লেগে সরাসরি বা ঠিক পরেই সেই খেলোয়াড় গোল করলে অপরাধ।', 2),
('fouls', 'Two yellow cards in one match make a red card.', 'এক ম্যাচে দুটি হলুদ কার্ড মানে লাল কার্ড।', 3),
('fouls', 'A goalkeeper who holds the ball for more than eight seconds gives the other team a corner.', 'গোলরক্ষক আট সেকেন্ডের বেশি বল হাতে রাখলে প্রতিপক্ষ কর্নার পায়।', 4),
('freekick', 'You can score straight from a direct free kick. From an indirect one, another player must touch the ball first.', 'সরাসরি ফ্রি কিক থেকে সোজা গোল করা যায়। পরোক্ষ ফ্রি কিকে আগে অন্য কোনো খেলোয়াড়ের বল ছুঁতে হবে।', 1),
('freekick', 'The referee holds one arm up to show that the kick is indirect.', 'এক হাত ওপরে তুলে রেফারি বোঝান কিকটি পরোক্ষ।', 2),
('freekick', 'Opponents stay 9.15 m from the ball. Attackers stay at least 1 m from a wall of three or more.', 'প্রতিপক্ষ বল থেকে ৯.১৫ মিটার দূরে থাকবে। তিন বা বেশি জনের দেয়াল থেকে আক্রমণকারীরা অন্তত ১ মিটার দূরে থাকবে।', 3),
('penalty', 'The kick is taken from 11 m, by one named player.', '১১ মিটার দূর থেকে নির্ধারিত একজন খেলোয়াড় কিক নেয়।', 1),
('penalty', 'When the ball is kicked, the goalkeeper needs part of one foot on, in line with, or behind the goal line.', 'কিকের মুহূর্তে গোলরক্ষকের অন্তত এক পায়ের কিছু অংশ গোললাইনে, লাইন বরাবর বা পেছনে থাকতে হবে।', 2),
('penalty', 'If the kicker accidentally touches it twice as they kick and it goes in, the kick is retaken.', 'কিকের সময় ভুল করে দুবার স্পর্শ হয়ে বল জালে গেলে কিক আবার নেওয়া হয়।', 3),
('throwin', 'Use both hands, from behind and over the head, with part of each foot on or behind the touchline.', 'দুই হাতে, মাথার পেছন থেকে ওপর দিয়ে ছুড়তে হবে। দুই পায়ের কিছু অংশ টাচলাইনে বা তার বাইরে মাটিতে থাকবে।', 1),
('throwin', 'You cannot score directly from a throw-in.', 'থ্রো-ইন থেকে সরাসরি গোল হয় না।', 2),
('throwin', 'If a team wastes time, the referee counts down five seconds. After that the other team gets the throw.', 'সময় নষ্ট করলে রেফারি পাঁচ সেকেন্ড গোনেন। তারপরও না নিলে থ্রো পায় অন্য দল।', 3),
('goalkick', 'It is given when an attacker was last to touch the ball before it crossed the goal line with no goal.', 'আক্রমণকারীর শেষ স্পর্শে বল গোললাইন পার হয়েছে কিন্তু গোল হয়নি, তখন গোল কিক।', 1),
('goalkick', 'Take it from anywhere in the goal area. Opponents wait outside the penalty area until the ball moves.', 'গোল এরিয়ার যেকোনো জায়গা থেকে নেওয়া যায়। বল না নড়া পর্যন্ত প্রতিপক্ষ পেনাল্টি এরিয়ার বাইরে থাকবে।', 2),
('goalkick', 'If a team wastes time, the referee counts down five seconds. After that the other team gets a corner.', 'সময় নষ্ট করলে রেফারি পাঁচ সেকেন্ড গোনেন। তারপরও না নিলে অন্য দল কর্নার পায়।', 3),
('corner', 'It is given when a defender was last to touch the ball before it crossed the goal line with no goal.', 'রক্ষণকারী দলের শেষ স্পর্শে বল গোললাইন পার হয়েছে কিন্তু গোল হয়নি, তখন কর্নার।', 1),
('corner', 'Opponents stay 9.15 m from the corner arc until the ball moves.', 'বল না নড়া পর্যন্ত প্রতিপক্ষ কর্নারের বৃত্তচাপ থেকে ৯.১৫ মিটার দূরে থাকবে।', 2),
('corner', 'You can score directly from a corner, against the other team.', 'কর্নার থেকে সরাসরি প্রতিপক্ষের জালে গোল করা যায়।', 3);

insert into public.match_moments (slug, title_en, title_bn, keywords, sort_order) values
('goal-cancelled', 'Why was that goal cancelled?', 'গোলটা বাতিল হলো কেন?', 'disallowed', 1),
('red-card', 'Why was that a red card?', 'লাল কার্ড কেন দেখানো হলো?', 'sent off', 2),
('no-offside-flag', 'Why was there no offside flag?', 'অফসাইডের পতাকা উঠল না কেন?', 'onside', 3),
('penalty-retaken', 'Why was the penalty taken again?', 'পেনাল্টি আবার নেওয়া হলো কেন?', 'retake retaken', 4),
('keeper-corner', 'Why a corner when the keeper had the ball?', 'বল গোলরক্ষকের হাতে, তবু কর্নার কেন?', 'eight seconds 8', 5),
('waiting-off-pitch', 'Why is that player waiting off the pitch?', 'ওই খেলোয়াড় মাঠের বাইরে দাঁড়িয়ে কেন?', 'injury treatment', 6);

insert into public.match_moment_reasons (moment_slug, text_en, text_bn, sort_order) values
('goal-cancelled', 'A team-mate or the scorer was offside.', 'গোলদাতা বা তার কোনো সতীর্থ অফসাইডে ছিল।', 1),
('goal-cancelled', 'The scoring team committed a foul or handball before the ball went in.', 'বল জালে যাওয়ার আগে গোল করা দল ফাউল বা হ্যান্ডবল করেছে।', 2),
('goal-cancelled', 'The ball had already gone out, or not all of it crossed the goal line.', 'বল আগেই বাইরে চলে গিয়েছিল, অথবা পুরো বল গোললাইন পার হয়নি।', 3),
('red-card', 'The player used far too much force, or hit, bit or spat at someone.', 'অতিরিক্ত শক্তি ব্যবহার করেছে, অথবা কাউকে আঘাত করেছে, কামড়েছে বা থুতু দিয়েছে।', 1),
('red-card', 'They stopped a goal or an obvious scoring chance with a foul or handball. Some of these cases are yellow instead.', 'ফাউল বা হ্যান্ডবল করে নিশ্চিত গোল বা স্পষ্ট গোলের সুযোগ নষ্ট করেছে। কিছু ক্ষেত্রে এতে হলুদ কার্ড হয়।', 2),
('red-card', 'They used offensive, insulting or abusive language.', 'আপত্তিকর, অপমানজনক বা গালিগালাজের ভাষা ব্যবহার করেছে।', 3),
('red-card', 'It was their second yellow card.', 'এটি ছিল তার দ্বিতীয় হলুদ কার্ড।', 4),
('no-offside-flag', 'They were level or in their own half when the ball was played, and ran forward afterwards.', 'বল খেলার মুহূর্তে তারা সমান লাইনে বা নিজেদের অর্ধে ছিল, দৌড়েছে তার পরে।', 1),
('no-offside-flag', 'The ball came directly from a goal kick, throw-in or corner.', 'বল সরাসরি গোল কিক, থ্রো-ইন বা কর্নার থেকে এসেছে।', 2),
('no-offside-flag', 'They were in an offside position but did not get involved.', 'তারা অফসাইড অবস্থানে ছিল, কিন্তু খেলায় জড়ায়নি।', 3),
('no-offside-flag', 'The assistant may also wait to see how the attack ends before raising the flag.', 'আক্রমণের শেষ দেখে তারপর পতাকা তুলতেও সহকারী রেফারি অপেক্ষা করতে পারেন।', 4),
('penalty-retaken', 'The goalkeeper left the line too early and saved it.', 'গোলরক্ষক আগেই লাইন ছেড়ে এগিয়ে এসে বল ঠেকিয়েছে।', 1),
('penalty-retaken', 'The kicker''s team-mate ran in too early and clearly put the goalkeeper off, and the ball went in.', 'কিকারের সতীর্থ আগেই ঢুকে স্পষ্টভাবে গোলরক্ষকের অসুবিধা করেছে, আর বল জালে গেছে।', 2),
('penalty-retaken', 'The kicker accidentally touched the ball twice as they kicked, and it went in.', 'কিকের সময় ভুল করে দুবার স্পর্শ হয়েছে এবং বল জালে গেছে।', 3),
('keeper-corner', 'The goalkeeper held the ball for more than eight seconds. The referee counts the last five with a raised hand.', 'গোলরক্ষক আট সেকেন্ডের বেশি বল ধরে রেখেছে। শেষ পাঁচ সেকেন্ড রেফারি হাত তুলে গোনেন।', 1),
('keeper-corner', 'A corner is also given if a team delays its goal kick past the five-second countdown.', 'পাঁচ সেকেন্ড গোনার মধ্যেও গোল কিক না নিলে কর্নার দেওয়া হয়।', 2),
('waiting-off-pitch', 'Their injury stopped play, so they must wait one minute after the restart.', 'তার চোটে খেলা থেমেছিল, তাই খেলা শুরুর পর এক মিনিট অপেক্ষা করতে হচ্ছে।', 1),
('waiting-off-pitch', 'They may be a substitute whose team-mate took more than 10 seconds to leave.', 'হতে পারে সে বদলি খেলোয়াড়, আর যার জায়গায় নামবে সে মাঠ ছাড়তে ১০ সেকেন্ডের বেশি নিয়েছে।', 2);

insert into public.match_moment_laws (moment_slug, law_slug, sort_order) values
('goal-cancelled', 'offside', 1),
('goal-cancelled', 'fouls', 2),
('goal-cancelled', 'inout', 3),
('red-card', 'fouls', 1),
('red-card', 'var', 2),
('no-offside-flag', 'offside', 1),
('penalty-retaken', 'penalty', 1),
('keeper-corner', 'fouls', 1),
('keeper-corner', 'goalkick', 2),
('waiting-off-pitch', 'referee', 1),
('waiting-off-pitch', 'players', 2);

insert into public.season_changes (figure, unit_en, unit_bn, text_en, text_bn, sort_order) values
(5, 'seconds', 'সেকেন্ড', 'A delayed throw-in gets a five-second countdown. Too slow, and the other team takes it.', 'থ্রো-ইনে দেরি করলে পাঁচ সেকেন্ড গোনা হয়। তাতেও না নিলে থ্রো পায় অন্য দল।', 1),
(5, 'seconds', 'সেকেন্ড', 'A delayed goal kick gets the same countdown. Too slow, and it becomes a corner.', 'গোল কিকে দেরি করলেও একই গণনা। তাতেও না নিলে অন্য দল কর্নার পায়।', 2),
(10, 'seconds', 'সেকেন্ড', 'A player being replaced must leave within ten seconds, or the substitute has to wait.', 'বদলি হওয়া খেলোয়াড়কে দশ সেকেন্ডের মধ্যে মাঠ ছাড়তে হবে, নইলে নতুনজনকে অপেক্ষা করতে হয়।', 3),
(1, 'minute', 'মিনিট', 'A player whose injury stops play usually stays off for one minute after the restart.', 'যার চোটে খেলা থামে, খেলা শুরুর পর তাকে সাধারণত এক মিনিট বাইরে থাকতে হয়।', 4),
(2, 'yellows', 'হলুদ', 'VAR can now correct a red card that came from a clearly wrong second yellow.', 'স্পষ্ট ভুল দ্বিতীয় হলুদ থেকে আসা লাল কার্ড এখন VAR শুধরাতে পারে।', 5);

insert into public.offside_examples (is_offence, title_en, title_bn, text_en, text_bn, scene, sort_order) values
(true, 'They play the ball', 'সে বল খেলে', 'Touching a ball that a team-mate passed is enough.', 'সতীর্থের দেওয়া বল ছুঁলেই যথেষ্ট।', '{"us":[[38,12],[18,37]],"them":[[34,3],[27,21],[50,20]],"path":[[19,34.6],[36.8,14]]}'::jsonb, 1),
(true, 'They block the keeper''s view', 'সে গোলরক্ষকের চোখ আড়াল করে', 'Standing in the way of an opponent who needs to see the ball counts, even without a touch.', 'বল না ছুঁলেও প্রতিপক্ষের দৃষ্টি স্পষ্টভাবে আড়াল করলে অপরাধ।', '{"us":[[34,9],[36,33]],"them":[[33.5,3],[20,18],[49,17]],"path":[[36,30.6],[36.9,1]]}'::jsonb, 2),
(true, 'They challenge an opponent', 'সে প্রতিপক্ষকে চ্যালেঞ্জ করে', 'Going for the ball with an opponent, or clearly affecting their chance to play it.', 'বলের জন্য প্রতিপক্ষের সঙ্গে লড়াই করা, বা তার বল খেলায় স্পষ্ট বাধা দেওয়া।', '{"us":[[39,9.5],[14,34]],"them":[[36.5,6],[24,20],[51,19]],"path":[[15,31.6],[37,8.6]]}'::jsonb, 3),
(true, 'They use a rebound', 'সে ফিরতি বল কাজে লাগায়', 'The ball comes back off the post, or off an opponent by deflection or save, to a player who was already offside.', 'পোস্টে লেগে, বা প্রতিপক্ষের গায়ে লেগে কিংবা সেভ হয়ে বল আসে আগে থেকেই অফসাইডে থাকা খেলোয়াড়ের কাছে।', '{"us":[[46,8],[28,31]],"them":[[33,2.5],[22,19],[52,18]],"path":[[28.6,28.6],[37.8,0.4],[44.6,6.4]]}'::jsonb, 4),
(false, 'Straight from a throw-in', 'সরাসরি থ্রো-ইন থেকে', 'The first player to receive the throw cannot be offside.', 'থ্রো থেকে সরাসরি বল পেলে অফসাইড হয় না।', '{"us":[[22,11],[-0.3,27]],"them":[[34,3],[28,20],[46,19]],"path":[[1,25],[20,12.6]]}'::jsonb, 1),
(false, 'Straight from a corner', 'সরাসরি কর্নার থেকে', 'It applies again once the ball is next played by a team-mate.', 'এরপর সতীর্থ আবার বল খেললেই অফসাইডের নিয়ম ফিরে আসে।', '{"us":[[38,5],[-0.2,-1.6]],"them":[[34,1.5],[28,9],[44,10]],"path":[[0.7,0.7],[36,3.8]]}'::jsonb, 2),
(false, 'Straight from a goal kick', 'সরাসরি গোল কিক থেকে', 'A long goal kick can go directly to a player behind the whole defence.', 'লম্বা গোল কিক সরাসরি পুরো রক্ষণের পেছনের খেলোয়াড়ের কাছে গেলেও সমস্যা নেই।', '{"us":[[38,14]],"them":[[34,3],[26,25],[48,24]],"path":[[31,43],[37.4,16.6]]}'::jsonb, 3),
(false, 'An opponent plays it to them', 'প্রতিপক্ষই বল দিয়ে দিলে', 'A defender deliberately plays the ball, even badly. A deflection or a save is different.', 'ডিফেন্ডার ইচ্ছা করে বল খেলেছে, খারাপভাবে হলেও। গায়ে লেগে আসা বা সেভ আলাদা ব্যাপার।', '{"us":[[42,10],[14,36]],"them":[[34,3],[26,24],[50,22]],"path":[[27,21.8],[40.6,11.6]]}'::jsonb, 4);

insert into public.offside_faqs (question_en, question_bn, answer_en, answer_bn, sort_order) values
('Which body parts count?', 'শরীরের কোন অংশ ধরা হয়?', 'Any part of the head, body or feet. Hands and arms do not count, for attackers, defenders or goalkeepers. The arm ends at the bottom of the armpit.', 'মাথা, শরীর বা পায়ের যেকোনো অংশ। হাত ও বাহু ধরা হয় না, গোলরক্ষকেরও না। বাহুর সীমা বগলের নিচ পর্যন্ত।', 1),
('Does the goalkeeper have to be the last player?', 'গোলরক্ষককেই কি শেষ খেলোয়াড় হতে হবে?', 'No. Count any two opponents. If the keeper has come forward, two outfield defenders, or a defender and the keeper, can set the line.', 'না। যেকোনো দুজন প্রতিপক্ষ ধরা হয়। গোলরক্ষক এগিয়ে এলে লাইন ঠিক হতে পারে দুজন ডিফেন্ডার, কিংবা একজন ডিফেন্ডার ও গোলরক্ষক দিয়ে।', 2),
('When exactly is the moment of the pass?', 'পাসের মুহূর্ত ঠিক কোনটি?', 'The first contact with the ball. The one exception is a throw by the goalkeeper, where the last contact counts.', 'বলে প্রথম স্পর্শের মুহূর্ত। একমাত্র ব্যতিক্রম গোলরক্ষকের হাতে ছোড়া বল, সেখানে শেষ স্পর্শ ধরা হয়।', 3),
('What is a deliberate play by a defender?', 'ডিফেন্ডারের ইচ্ছাকৃত খেলা কাকে বলে?', 'The defender had control of what they were doing and could pass, keep or clear the ball, even if they got it wrong. A ball that simply hits them, or a last-second stretch, is usually a deflection.', 'ডিফেন্ডারের নিয়ন্ত্রণ ছিল এবং সে পাস দিতে, বল রাখতে বা সরাতে পারত, ভুল করলেও। বল শুধু গায়ে লাগলে বা শেষ মুহূর্তে পা বাড়ালে সেটি সাধারণত ডিফ্লেকশন।', 4),
('Can a defender step off the pitch to catch someone offside?', 'ডিফেন্ডার মাঠের বাইরে গিয়ে কাউকে অফসাইডে ফেলতে পারে?', 'No. They are treated as being on the line until play next stops, or until their team plays the ball out of its penalty area towards halfway. Leaving deliberately is a yellow card.', 'না। খেলা না থামা পর্যন্ত, বা তার দল বল মাঝমাঠের দিকে নিজেদের পেনাল্টি এরিয়ার বাইরে না পাঠানো পর্যন্ত, তাকে লাইনের ওপর ধরা হয়। ইচ্ছা করে বের হলে হলুদ কার্ড।', 5),
('Where is the free kick taken?', 'ফ্রি কিক কোথা থেকে হয়?', 'It is an indirect free kick from where the offence happened, meaning where the player got involved. That can even be in their own half.', 'যেখানে অপরাধ হয়েছে, অর্থাৎ যেখানে খেলোয়াড় খেলায় জড়িয়েছে, সেখান থেকে পরোক্ষ ফ্রি কিক। সেটি তার নিজের অর্ধেও হতে পারে।', 6);

insert into public.quiz_questions (slug, is_offside, question_en, question_bn, explanation_en, explanation_bn, scene, show_line, sort_order) values
('level-at-pass', false, 'The attacker is exactly level with the second-last defender when the pass is played, then runs through and scores.', 'পাস দেওয়ার মুহূর্তে আক্রমণকারী শেষ থেকে দ্বিতীয় ডিফেন্ডারের ঠিক সমান লাইনে, তারপর দৌড়ে গিয়ে গোল করে।', 'Level is onside. What counts is the moment of the pass, not where they finish.', 'সমান লাইনে থাকলে অনসাইড। কোথায় গিয়ে থামল তা নয়, পাসের মুহূর্তটাই আসল।', '{"us":[[39,20],[18,36]],"them":[[34,3],[28,20],[50,24]],"path":[[19,33.6],[40,8]]}'::jsonb, true, 1),
('blocks-keeper-view', true, 'A team-mate shoots. The marked attacker never touches the ball, but stands right in the goalkeeper''s line of sight.', 'সতীর্থ শট নেয়। চিহ্নিত আক্রমণকারী বল ছোঁয় না, কিন্তু ঠিক গোলরক্ষকের দৃষ্টির সামনে দাঁড়িয়ে।', 'Clearly blocking an opponent’s view of the ball is getting involved. Indirect free kick.', 'প্রতিপক্ষের দৃষ্টি স্পষ্টভাবে আড়াল করা মানেই খেলায় জড়ানো। পরোক্ষ ফ্রি কিক।', '{"us":[[34,8],[36,32]],"them":[[33.6,2.5],[20,17],[50,17]],"path":[[36,29.6],[36.9,1]]}'::jsonb, true, 2),
('straight-from-throw-in', false, 'A throw-in goes directly to an attacker standing behind every defender.', 'থ্রো-ইন সরাসরি যায় সব ডিফেন্ডারের পেছনে দাঁড়ানো আক্রমণকারীর কাছে।', 'There is no offside offence directly from a throw-in, goal kick or corner.', 'থ্রো-ইন, গোল কিক বা কর্নার থেকে সরাসরি বল পেলে অফসাইড নেই।', '{"us":[[20,9],[-0.3,24]],"them":[[34,3],[30,18],[46,20]],"path":[[1,22],[18.4,10.4]]}'::jsonb, false, 3),
('behind-the-ball', false, 'The winger reaches the goal line and passes back. The attacker has only the keeper in front, but is behind the ball.', 'উইঙ্গার গোললাইনের কাছে গিয়ে পেছনে পাস দেয়। আক্রমণকারীর সামনে শুধু গোলরক্ষক, তবে সে বলের পেছনে।', 'You must be ahead of the ball to be in an offside position.', 'অফসাইড অবস্থানে থাকতে হলে বলেরও সামনে থাকতে হয়।', '{"us":[[36,9],[53,4.6]],"them":[[37,2],[24,16],[46,17]],"path":[[51,3.4],[38.6,8]]}'::jsonb, true, 4),
('rebound-off-post', true, 'A shot hits the post and comes back to an attacker who was ahead of the defenders when the shot was taken. They score.', 'শট পোস্টে লেগে ফিরে আসে এমন আক্রমণকারীর কাছে, যে শটের মুহূর্তে ডিফেন্ডারদের পেছনে ছিল। সে গোল করে।', 'They gained an advantage from being offside when the team-mate shot. The post does not reset it.', 'সতীর্থের শটের সময় অফসাইডে থেকে সে সুবিধা পেয়েছে। পোস্টে লাগলে নতুন করে হিসাব শুরু হয় না।', '{"us":[[45,8],[29,32]],"them":[[33,2.5],[22,18],[52,17]],"path":[[29.4,29.6],[37.8,0.4],[43.6,6.4]]}'::jsonb, true, 5);
