/* Ask the referee: finds the part of the rules that answers a question.
   It runs on the device and never writes its own rules: every answer is text that is already in the app.
   1. WORDS turns English, Bangla and Bangla in English letters into the same ideas.
   2. PLACES lists every part of the rules with example questions, written in English only.
   3. find() compares the ideas in the question with the ideas in the examples.
   To teach it a word, add it to WORDS. To teach it a question, add it to PLACES. Then run: node tools/test_ask.mjs */
const AskBrain=(()=>{
/* idea: every way to say it, separated by commas */
const WORDS={
offside:'offside,off side,onside,on side,offsaid,ofside,অফসাইড,অফ সাইড,অনসাইড,অফসাইট',
goalkick:'goal kick,goalkick,গোল কিক,গোলকিক',
freekick:'free kick,freekick,fk,ফ্রি কিক,ফ্রিকিক,ফ্রী কিক',
direct:'direct free kick,direct,directly,straight,straight from,সরাসরি,shorashori,sorasori,shorasori,প্রত্যক্ষ',
indirect:'indirect,indirect free kick,পরোক্ষ,ইনডিরেক্ট',
penalty:'penalty,penalties,penalty kick,pk,spot kick,penalti,penalty shot,পেনাল্টি,পেনাল্টী,পেনাল্টি কিক,পেনাল্টি শট',
shootout:'shoot out,five penalties,5 penalties,five penalties each,after penalties,shootout,penalty shootout,penalty shoot out,tie breaker,tiebreaker,tiebreak,টাইব্রেকার,ট্রাইবেকার,টাই ব্রেকার,পেনাল্টি শুটআউট,শুটআউট',
area:'penalty area,penalty box,big box,box,18 yard box,the area,dbox,d box,পেনাল্টি এলাকা,পেনাল্টি এরিয়া,পেনাল্টি বক্স,বড় বক্স,বক্স,ডি বক্স,ডিবক্স',
outarea:'outside the box,outside the area,outside the penalty area,outside penalty box,outside the penalty box,outside penalty area,outside his area,outside box,out of the box,out of his box,outside big box,বক্সের বাইরে,ডি বক্সের বাইরে,এরিয়ার বাইরে,এলাকার বাইরে,boxer baire,box er baire',
after:'what happens,what happen,what happens if,what kick,what now,punishment,punished,penalised,penalized,sanction,consequence,ki hoy,ki hobe,কী হয়,কি হয়,কী হবে,কি হবে,শাস্তি',
smallbox:'goal area,small box,six yard box,6 yard box,ছোট বক্স,গোল এলাকা,গোল এরিয়া',
corner:'corner,corner kick,kona,কর্নার,কর্ণার,কর্নার কিক',
throwin:'throw in,throwin,throw ins,throwing in,thro in,থ্রো ইন,থ্রোইন,থ্রো',
throwball:'throw,throws,thrown,throwing,chhora,chora,ছোড়া,ছুড়ে,ছুড়লে,ছুঁড়ে,ছুঁড়লে,ছুড়তে,ছুড়বে',
kickoff:'kick off,kickoff,কিক অফ,কিকঅফ,centre kick',
start:'start,begin,begins,started,shuru,suru,shuru hoy,শুরু',
restart:'restart,restarts,resume,abar shuru,আবার শুরু',
toss:'toss,coin,coin toss,টস,কয়েন,মুদ্রা',
dropball:'dropped ball,drop ball,ড্রপ বল,ড্রপবল',
handball:'handball,hand ball,handbal,hendball,হ্যান্ডবল,হ্যান্ড বল,হাতে বল,বলে হাত,হাতে লাগলে,hat e lagle,hate lagle,ball hits hand,ball hit his hand,ball hits the hand,ball hits arm,ball hit his arm,ball hits his arm,ball hits my arm,ball hit my hand,ball hits my hand,ball hits his hand,ball touches the hand,ball touched his hand,hit his arm,hits the arm,hat e ball,hate ball,ball hate,touch the ball with hand,touch ball with hand,touched the ball with his hand',
hand:'hand,hands,arm,arms,elbow,haat,hat,hate,haate,হাত,বাহু',
keeper:'goalkeeper,goal keeper,keeper,goalie,gk,golkeeper,golrokkhok,goalrokkhok,গোলরক্ষক,গোলকিপার,গোল কিপার,কিপার,গোলকীপার,গোলরক্ষী',
hold:'hold,rakhte,rakhe,holds,holding,held,keep hold,keep the ball,keeps the ball,dhore,dhorte,dhore rakhte,ধরে,ধরে রাখ,ধরতে,রাখতে',
armup:'arm up,arms up,holds his arm up,arm in the air,arm raised,raises his arm,raised arm,hand up,হাত তুলে,হাত উঁচু,হাত ওপরে',
signal:'signal,signals,gesture,sign,ইশারা,সংকেত',
eight:'eight,ten seconds holding,eight second,koto second,কত সেকেন্ড,too long,eight seconds,8 seconds,8 second,six seconds,6 seconds,8 sec,৮ সেকেন্ড,আট সেকেন্ড,ছয় সেকেন্ড',
backpass:'back pass,backpass,pass back,passes back to,passes back,passes it back,pass to keeper,pass to the keeper,pass to goalkeeper,pass to his own keeper,pass to own keeper,ব্যাক পাস,ব্যাকপাস',
pickup:'pick up,picks up,picked up,picks it up,pick it up,picked it up,picks,pick,catch,catches,pick the ball,tola,tule,তুলে,তুলতে',
pass:'pass,passes,passed,passing,পাস',
moment:'moment,exact moment,when the ball is played,muhurto,মুহূর্ত,মুহূর্তে',
foul:'foul,fouls,fouled,faul,fowl,ফাউল',
tackle:'tackle,tackles,tackling,sliding,slide tackle,slide,trip,trips,tripping,push,pushing,pushes,pull,pulling,shirt pull,kick an opponent,kicking an opponent,dhakka,ট্যাকল,ট্যাকেল,ধাক্কা,ল্যাং,লেঙ্গি,টেনে',
shoulder:'shoulder,shoulders,shoulder charge,barge,kadh,কাঁধ',
card:'card,cards,booking,booked,kard,কার্ড',
yellow:'yellow,yellow card,yellows,caution,holud,holud card,হলুদ,হলুদ কার্ড,হলুদ কার্ডের',
red:'red,red card,reds,sent off,sending off,send off,expelled,laal,lal,lal card,লাল,লাল কার্ড,লালকার্ড',
secondyellow:'কয়টা হলুদ,কয়টি হলুদ,কত হলুদ,koyta holud,how many yellow,how many yellows,second yellow,two yellow,two yellows,2 yellow,2 yellows,two yellow cards,2 yellow cards,double yellow,2nd yellow,দুই হলুদ,দুটি হলুদ,দুইটা হলুদ,দুটো হলুদ,২ হলুদ,২টা হলুদ,2ta holud,duita holud,dui holud,দ্বিতীয় হলুদ',
reckless:'reckless,careless,dangerous tackle,too much force,excessive force,hard tackle,bad tackle,violent,serious foul play,বিপজ্জনক ট্যাকল,বেপরোয়া',
hit:'hit an opponent,punch,punches,punching,bite,biting,spit,spitting,spat,hits,kicked an opponent,fight,fighting,headbutt,slap,violence,mara,maramari,মারামারি,ঘুষি,থুতু,কামড়,মারলে',
abuse:'insult,insults,insulting,swear,swearing,abuse,abusive,bad language,racist,gali,গালি,গালাগালি',
chance:'clear chance,goal chance,goalscoring chance,goal scoring chance,obvious chance,scoring chance,scoring opportunity,goalscoring opportunity,goal scoring opportunity,dogso,last man,certain goal,sure goal,denying a goal,stop a goal,stops a goal,one on one,গোলের সুযোগ,নিশ্চিত গোল,শেষ ডিফেন্ডার',
dive:'dive,dives,diving,simulation,pretend,acting,fake a foul,fakes a foul,অভিনয়,ডাইভ',
waste:'waste time,wastes time,wasting time,time wasting,timewasting,delay,delays,delaying,delayed,takes too long,take too long,too slow,slow,slowly,countdown,5 seconds,five seconds,5 second,deri,deri korle,somoy noshto,সময় নষ্ট,দেরি,দেরী,পাঁচ সেকেন্ড,৫ সেকেন্ড,ধীরে',
argue:'argue,arguing,argues,dissent,shout,shouting,shouts,protest,protests,complain,complaining,torko,তর্ক,চিৎকার,প্রতিবাদ',
shirtoff:'take off shirt,takes off shirt,take his shirt off,takes his shirt off,shirt off,remove shirt,removes shirt,removing shirt,removing his shirt,take off jersey,jersey khulle,জার্সি খুললে,জার্সি খোলা,জার্সি খুলে',
coach:'coach,manager,coaches,bench,কোচ,ম্যানেজার',
mouth:'cover mouth,covers mouth,covering mouth,covering the mouth,covers his mouth,cover his mouth,cover their mouth,mouth,মুখ ঢাক,মুখ ঢেকে,মুখ',
walkoff:'walk off,walks off,walking off,walk off the pitch,leave in protest,refuse to play,মাঠ ছেড়ে',
advantage:'advantage,play on,played on,let play go on,not stop the game,অ্যাডভান্টেজ,এডভান্টেজ,সুবিধা',
referee:'referee,ref,refs,refree,refere,refari,umpire,রেফারি,রেফারী',
assistant:'assistant,assistants,assistant referee,linesman,linesmen,line judge,লাইন্সম্যান,লাইনসম্যান,সহকারী',
threeref:'three referees,3 referees,three refs,more than one referee,two referees',
fourth:'fourth official,4th official,fourth referee,4th referee,চতুর্থ রেফারি,চতুর্থ অফিসিয়াল',
flag:'flag,flags,potaka,পতাকা,ফ্ল্যাগ',
corneflag:'corner flag,corner post,কর্নার পতাকা,কর্নার ফ্ল্যাগ',
var:'var,video assistant,video referee,video review,video replay,replay,vedio,ভার,ভিএআর,ভিডিও রেফারি,ভিডিও রিভিউ,ভিডিও',
screen:'screen,monitor,মনিটর,স্ক্রিন',
check:'check,checks,checked,review,reviews,reviewed,overturn,cover,covers,যাচাই,দেখতে পারে,চেক',
decide:'decide,decides,overrule,overrules,overruled,disagree,disagrees,final decision,final say,last word,siddhanto,সিদ্ধান্ত,চূড়ান্ত',
change:'change,changes,changed,changing,replace,bodol,bodlano,বদল,বদলানো,বদলাতে,পরিবর্তন,পাল্টা',
sub:'substitute,substitutes,substitution,substitutions,sub,subs,subbed,subbed off,replaced,substituted,change player,change players,bodli,বদলি,খেলোয়াড় বদল,খেলোয়াড় পরিবর্তন,সাবস্টিটিউট',
comeback:'come back,comes back,come back on,return,returns,re enter,abar namte,আবার মাঠে,abar mathe,firte,ফিরতে,আবার নামতে,ফিরে আস',
many:'how many,limit,koto gulo,number of,maximum,max,at most,koyta,koita,koto jon,kotojon,koyjon,koijon,কয়জন,কতজন,কয়টা,কয়টি,কতটি,কতগুলো,কত জন,সর্বোচ্চ',
player:'player,players,team,teams,squad,man,men,person,kheloar,khelowar,kheloyar,খেলোয়াড়,প্লেয়ার,দল,দলে,টিম,জন',
fewer:'fewer,6 players,six players,with 6,with 7,with six,fewer than,less than,minimum,at least seven,seven players,7 players,short of players,not enough players,সর্বনিম্ন,কমপক্ষে,সাতজন,৭ জন,কম খেলোয়াড়,kom',
eleven:'eleven,11 players,11,এগারো,১১ জন',
swap:'swap,swaps,swap places,become goalkeeper,become the goalkeeper,go in goal,play in goal,জায়গা বদল',
kit:'kit,wear,wears,wearing,clothes,uniform,equipment,shirt,shirts,shorts,socks,jersey,boots,boot,shoes,barefoot,porte,porbe,পরতে,পরে,পোশাক,জার্সি,বুট,জুতা,মোজা,সরঞ্জাম',
shin:'shinguard,shinguards,shin guard,shin guards,shin pad,shin pads,শিনগার্ড,শিন গার্ড,শিন প্যাড',
jewel:'কানের দুল,jewellery,jewelry,ring,rings,earring,earrings,necklace,chain,wear a watch,wrist watch,smart watch,wearing a watch,bracelet,piercing,accessory,accessories,আংটি,দুল,চেইন,অলংকার,গয়না,ঘড়ি,মালা',
headgear:'headgear,head cover,hijab,glasses,mask,face mask,helmet,cap,turban,চশমা,মাস্ক,হিজাব,টুপি',
colour:'colour,different shirt,different shirts,different jersey,different kit,color,colours,colors,different colour,same colour,same color,rong,রঙ,রং',
highfoot:'high foot,high boot,high kick,dangerous play,scissor kick,উঁচু পা',
danger:'dangerous,danger,safe,unsafe,বিপজ্জনক',
ball:'ball,balls,football,বল',
burst:'burst,bursts,pop,pops,popped,puncture,punctured,explode,deflate,deflated,flat,fete,fete gele,ফেটে,ফাটলে,ফুটো',
ends:'change ends,change sides,switch sides,swap sides,switch ends,sides,প্রান্ত বদল,পাশ বদল',
weight:'weight,weigh,weighs,heavy,ojon,ওজন,ভারী',
size:'size,big,large,long is the pitch,wide,width,length,measure,measurements,dimensions,how big,how long is the pitch,how long is a pitch,how long is the field,how wide,boro,maap,map,মাপ,বড়,দৈর্ঘ্য,প্রস্থ,লম্বা,চওড়া,আকার',
high:'high,height,tall,উঁচু,উচ্চতা',
pitch:'pitch,field,ground,stadium,playground,math,maath,mather,মাঠ',
goalpost:'goalpost,goalposts,goal post,goal posts,post,posts,crossbar,cross bar,woodwork,goal size,গোলপোস্ট,গোল পোস্ট,পোস্ট,ক্রসবার,বারে,বার',
line:'line,lines,edge,dag,দাগ,লাইন,রেখা',
endline:'end line,goal line,endline,গোললাইন,গোল লাইন',
sideline:'touchline,touch line,sideline,side line,সাইডলাইন,টাচলাইন',
circle:'circle,centre circle,center circle,arc,the d,spot,penalty spot,marks,markings,বৃত্ত,বিন্দু,মাঝবৃত্ত',
out:'out,out of play,goes out,went out,out of bounds,crossed the line,crosses the line,cross the line,crosses,crossed,cross,whole ball,baire,bahire,বাইরে,পার',
backwards:'backwards,backward,back,পেছনে,পিছনে',
air:'in the air,air,flies,ground,touch the ground,শূন্যে,আকাশে,মাটি',
hitref:'hits the referee,hit the referee,hits referee,ball hits ref,hits the ref,touches the referee,রেফারির গায়ে,রেফারিকে লাগলে',
goal:'goal,goals,gol,গোল',
score:'score,scores,scored,scoring,score from,gol kora,gol hobe,gol hoy,গোল করা,গোল করতে,গোল হয়,গোল হবে',
owngoal:'own goal,own net,own team s goal,nijer gol,নিজের গোলে,নিজের গোল,আত্মঘাতী',
cancel:'cancelled,canceled,disallowed,ruled out,not count,not counted,does not count,doesnt count,didnt count,did not count,no goal,batil,বাতিল',
goaltech:'goal line technology,technology,sensor,hawkeye,প্রযুক্তি',
win:'win,wins,winner,jite,জেতে,জয়ী,জিত',
draw:'draw,no one is ahead,nobody is ahead,no winner,nobody wins,drawn,tie,tied,level,equal,same score,ড্র,সমান,সমতা',
extratime:'extra time,extra half,extratime,অতিরিক্ত ৩০,এক্সট্রা টাইম,অতিরিক্ত সময়ের খেলা',
added:'added time,injury time,stoppage time,additional time,extra minutes,add time,time added,added minutes,অতিরিক্ত সময়,ইনজুরি টাইম,যোগ করা সময়,ইনজুরি সময়,স্টপেজ টাইম',
stopclock:'clock stop,clock stops,stop the clock,clock stopped,time stop,time stops,ঘড়ি থামে',
board:'board,electronic board,বোর্ড',
time:'time,minute,minutes,clock,duration,last,lasts,90,ninety,match time,somoy,minit,সময়,মিনিট,ঘড়ি',
howlong:'how long,for how long,kotokkhon,koto khon,koto somoy,কতক্ষণ,কত সময়,কত মিনিট,koto minute',
match:'match,game,matches,khela,ম্যাচ,খেলা,খেলায়',
half:'half,halves,first half,second half,অর্ধ,হাফ',
halftime:'half time,halftime,break,interval,birati,biroti,হাফটাইম,হাফ টাইম,বিরতি',
drinks:'drinks break,hot,cooling break,water break,water,drink,hot weather,hydration,পানি,পানি পান,গরম',
injury:'injury,injured,hurt,injuries,treatment,medical,doctor,physio,ahoto,chot,চোট,আহত,ইনজুরি,চিকিৎসা,ব্যথা',
wait:'wait,waits,waiting,wait outside,stand outside,off the pitch,one minute,1 minute,অপেক্ষা,এক মিনিট,বাইরে যেতে,mather baire jete,has to go off,have to go off',
leave:'leave,leaves,leave slowly,go off,10 seconds,ten seconds,দশ সেকেন্ড,১০ সেকেন্ড,মাঠ ছাড়',
distance:'distance,how far,far,far away,metres,meters,metre,meter,yards,9.15,10 yards,koto dure,dure,dur,কত দূরে,কত দূর,দূরে,দূরত্ব,মিটার',
front:'in front of thrower,in front of the thrower,in front',
wall:'wall,deyal,দেয়াল,ওয়াল',
stand:'stand,stands,where do players stand,where should,position,darabe,দাঁড়াবে,দাঁড়াতে,দাঁড়িয়ে,দাঁড়ায়',
twice:'twice,two times,second time,again,double touch,touch it twice,touches it twice,dui bar,duibar,দুবার,দুইবার,দুই বার,আবার ছুঁ',
retake:'retake,abar mara,আবার মারা,retaken,taken again,take again,redo,repeated,আবার নেওয়া,আবার নিতে,পুনরায়',
rebound:'rebound,miss,misses,missed,মিস,rebounds,comes back off,bounces back,bounce back,bounces,ফিরতি,ফিরলে,ফিরে এলে,ফিরে আসলে,রিবাউন্ড',
fake:'fake,feint,stutter,stop in run up,run up,stops before kicking,pause,pauses,stop before kicking,stop before shooting,wait before kicking,panenka,ভান,থামতে',
slip:'slip,slips,slipped,pichle,পিছলে',
early:'early,too early,run in,runs in,ran in,encroach,encroachment,enter the box,enters the box,entered the box,entered,entering,inside the box before,আগে ঢুক,আগেই,আগে দৌড়',
offline:'off the line,off his line,off their line,leave the line,leave the goal line,come off the line,comes off the line,stay on the line,on the line,move before,moves before,লাইন ছেড়ে,লাইনে থাক,লাইন ছাড়',
wrongthrow:'foul throw,wrong throw,bad throw,done wrongly,wrongly,wrong,incorrect,mistake,ভুল,vul,bhul',
take:'take,takes,taken,taking,how to,nite,neoa,নেওয়া,নিতে,নেয়',
who:'who,which team,ke,kara,কে,কার,কারা,কোন দল',
why:'why,reason,keno,কেন,কারণ',
when:'when,kokhon,কখন,কবে',
mean:'mean,means,meaning,what is,whats,explain,definition,rule of,rules of,mane,ki jinish,মানে,কী,কাকে বলে,নিয়ম কী,niyom,niom,নিয়ম',
howdo:'how do,how does,how is,how it works,work,works,kivabe,kibhabe,kemne,কীভাবে,কিভাবে,কেমনে',
can:'can,allowed,allow,legal,permitted,may,possible,okay,para jabe,jabe,parbe,pare,পারে,পারবে,পারি,যাবে,যায়',
body:'body part,body parts,parts of the body,toe,foot,feet,head,knee,shorirer,শরীর,মাথা,পা',
lastdef:'second last,last defender,last player,defender,defenders,second last defender,ডিফেন্ডার,শেষ খেলোয়াড়',
involved:'involved,interfere,interferes,interfering,active,passive,not touch the ball,didnt touch,didnt touch the ball,did not touch,never touches,never touched,doesnt touch,doesnt touch the ball,does not touch the ball,without touching,standing offside,জড়া,বল না ছুঁ',
view:'view,block the view,blocks the view,line of sight,in front of the keeper,in front of the goalkeeper,দৃষ্টি,চোখ আড়াল',
behind:'behind the ball,behind ball,বলের পেছনে,বলের পিছনে',
beyond:'behind the last defender,behind the defenders,behind the defence,behind everyone,past the defender,past the defenders,past the last defender',
ownhalf:'own half,নিজের অর্ধ,নিজের হাফ,nijer half',
deliberate:'deliberate,deliberately,on purpose,intentional,intentionally,accidental,accident,accidentally,by accident,by mistake,iccha kore,ইচ্ছা কর,ইচ্ছাকৃত,ভুল করে,অনিচ্ছা',
deflect:'deflect,deflection,deflects,deflected,ডিফ্লেকশন,গায়ে লেগে',
stepoff:'step off,steps off,step off the pitch,leaves the pitch to,mather baire giye,মাঠের বাইরে গিয়ে',
quick:'quick,quickly,without whistle,before the whistle,whistle,বাঁশি,তাড়াতাড়ি',
season:'new rule,new rules,new law,new laws,rule change,rule changes,rules changed,changed this season,new this season,this season,2026,latest rules,notun niyom,নতুন নিয়ম,নতুন',
friendly:'friendly,friendlies,প্রীতি ম্যাচ,প্রীতি',
bodycam:'body camera,bodycam,camera,ক্যামেরা',
today:'today,tonight,live score,live scores,todays match,fixtures,fixture,league table,standings,results,আজকের,আজ,লাইভ স্কোর,ajker,পয়েন্ট টেবিল',
myvideo:'my video,upload,upload a video,check a video,check my clip,clip,check video,ভিডিও যাচাই,ভিডিও দিয়ে',
quiz:'quiz,test me,test myself,practice,কুইজ',
/* questions about football that are not about its rules. They never get a sure answer */
other:'watch the match,watch the game,where can i watch,club,clubs,richest,yesterday,shop,paid,pay,salary,earn,earns,money,price,cost,costs,ticket,tickets,buy,shop,ban,banned,suspension,suspended,best,better,greatest,become,learn,train,training,invented,history,world cup,champions league,premier league,messi,ronaldo,mbappe,neymar,haaland,fans,woman,women,girls,phone,drugs,doping,gambling,bet,betting,kinbo,dam,beton,নিষেধাজ্ঞা,বেতন,দাম,টিকিট,সেরা,মেসি,রোনালদো,নেইমার,বিশ্বকাপ,কিনব,ইতিহাস'};
/* these say little about the topic, so they only break ties */
const LIGHT={who:.35,why:.5,when:.3,mean:.15,after:.5,howdo:.25,can:.2,take:.3,player:.35,match:.4,ball:.35,many:.8,change:.7,start:.6,stand:.6,goal:.7,pitch:.7,air:.6,card:.9,twice:1.1,score:1,time:.8,line:.8,howlong:.6};
/* small words that never matter */
const SKIP=new Set((`a an the is are was were be been do does did done i you he she they we it its his her their them him my your our me this that these those of to in on at for from with by and or if then than so but as not no yes there here what which where how will would should could shall must have has had get gets got give gives given go goes going happen happens happened next about just any some all one two please tell show find know want need rule rules law laws football soccer say says said let us also only when after before during into onto up down over under very too much more most other another someone somebody anyone opponent opponents attacker attackers teammate teammates mate official officials come comes came see make makes made really still ever never im youre theyre standing behind striker between ধরা whats does use uses using long outside still even also there because if my own kick kicks kicked touch touches side off team now fully proper properly count counts play plays playing continue proper add inside natural everyone where touched same ok jay sobai mone
ki ki? ta ti er r e ei oi ar o na naki hoy hobe hole hoe jodi tahole ami amar apni tumi se tar ke te theke diye kore korle korte kora ache ace ase bolo bolen bolun jante chai niye jonno sathe shathe dey debe dile dewa pabe pay kon kono ekta ekjon ek dui football er ta kothay koto bar
কি কী এ এই ঐ ওই ও আর না নাকি হয় হবে হলে হয়ে হয়েছে যদি তাহলে তবে আমি আমার আপনি তুমি সে তার তাকে এর র থেকে দিয়ে করে করলে করতে করা করবে আছে বলো বলুন বলেন জানতে চাই নিয়ে জন্য সঙ্গে সাথে দেয় দেবে দিলে দেওয়া পাবে পায় কোন কোনো একটা একটি একজন এক দুই ফুটবল ফুটবলে কোথায় কত বার লাগে লাগলে গেলে যদি তখন কিছু সব পর পরে আগে সময়ে মধ্যে ভেতরে প্রতিপক্ষ আক্রমণকারী সতীর্থ হতে কেউ সবাই করেন ঠিক মৌসুমে জিতলে পেলে পানের যেতে লেগে মারা আবার একই নিয়ে`).normalize('NFC').split(/\s+/));
/* parts of the rules: name of the part, then questions it answers.
   law.e0 is a longer explanation, law.f0 a short fact, q0 a What just happened card, d0 an offside detail,
   n0 / a0 / o0 the three lists on New this season, and page.x another page. */
const PLACES={
'offside.e0':'why offside rule|why does offside exist',
'offside.e1':'offside|beyond|beyond pass|what happens beyond pass|offside freekick can|what is offside|offside position mean|explain offside|how does offside work|when offside|offside line secondyellow last defender',
'offside.e2':'offside involved|when is offside an offence|standing offside involved|offside view keeper|offside view|offside rebound|offside not touch the ball|offside rebound post|offside can stand',
'offside.e3':'offside throw in|offside corner|offside goal kick|offside own half|offside draw level|can offside from throw in|offside behind the ball|can offside behind the ball|not offside when|straight from throw in offside|offside direct corner|offside direct goal kick|offside half',
'offside.e4':'what happens after offside|what happens offside|what kick offside|offside what now|offside restart|offside free kick|offside indirect|offside card|offside yellow card|offside punishment|offside flag wait',
d0:'offside body part|offside hand|offside shoulder|offside foot|can hand be offside',
d1:'offside keeper|offside keeper last defender|does keeper have to be last player offside|offside keeper forward',
d2:'offside moment|offside moment pass|when is offside judged pass|offside pass',
d3:'offside deflect|offside deliberate defender|offside defender touch deflect|offside deliberate|offside defender pass deliberate',
d4:'offside step off|defender step off pitch offside|offside defender leave pitch',
d5:'where is free kick taken offside stand|where offside free kick taken',
q0:'why goal cancelled|goal cancelled|when goal not count why|goal cancelled referee',
q1:'why red card|when red card|what gives red card|red card|red|sent off reason|red card hit|red card abuse|hit|abuse|hit player|abuse referee|red card rule',
q2:'why no offside flag|offside flag why not|offside flag',
q3:'why penalty retake|penalty retake|when is penalty taken again|penalty twice taken',
q4:'why corner keeper hold|corner keeper hold ball|corner keeper why',
q5:'why player waiting off pitch|player wait outside why|player wait',
'field.e0':'pitch size|how big pitch|pitch|size pitch line|pitch rule|size',
'field.f1':'goal size|goal high|goalpost size|goalpost high|goal size wide high|how high crossbar|how wide goal|goalpost',
'field.e1':'area|smallbox|what is the penalty area|area size|smallbox size|what is box|area mean|keeper hand area',
'field.e2':'circle|marks pitch|penalty spot distance|circle size|what is the circle|circle pitch|line marks',
'field.e3':'line in or out|foul on line area|foul line penalty|foul line penalty freekick|foul offline penalty|foul offline penalty freekick|is line part of area|ball on line|line pitch',
'ball.e0':'ball size|ball weight|ball|what ball size weight|weight',
'ball.e1':'ball burst|burst|burst penalty',
'ball.e3':'change ball|player change ball',
'players.e0':'how many players|how many players start match|fewer player match can|players eleven|players fewer|fewer|eleven|minimum players match|how many red match|many red team|players many team|players many pitch',
'players.e1':'how sub|sub comeback|sub take|sub enter|can sub return|sub howdo|sub rule stand',
'players.e2':'how many sub|sub many|sub|many change players|sub halftime|sub many match',
'players.e3':'sub leave slowly|sub leave|sub waste|player sub waste leave|sub leave ten seconds|player leave waste sub',
'players.e4':'swap keeper|player swap keeper|change keeper|sub keeper',
'kit.e0':'kit|what wear|kit must|player kit|keeper kit trousers|boots',
'kit.e1':'shin|shin why|shin must wear|shin kit',
'kit.e2':'jewel|kit jewel can wear|headgear|headgear kit|kit danger|jewel can|headgear can|kit not allowed',
'kit.e3':'colour|kit colour why|keeper colour|kit colour|keeper kit colour different|team same colour',
'kit.e4':'kit wrong|kit wrong what happens|kit referee wrong|play without boot|kit leave',
'referee.e0':'referee|what does referee do|referee job',
'referee.e1':'advantage|advantage foul|advantage mean|why referee advantage|why referee not stop foul|advantage when',
'referee.e2':'card mean|yellow red mean|yellow card|yellow mean|cards|yellow|what happens after red card player',
'referee.e3':'injury|injury player wait why|injury player|injury wait|injury stop game|injury leave comeback|injury keeper|injury wait leave|injury referee|injury match',
'referee.e4':'referee change decide|change decide|can referee change decision|referee decide wrong|decide',
'officials.e0':'who helps referee|threeref|threeref why|how many referee|assistant many|referee many match|assistant referee',
'officials.e1':'assistant flag|flag mean|flag|assistant flag mean',
'officials.e2':'fourth|what does fourth do|fourth board',
'officials.e3':'assistant referee disagree decide|assistant referee decide|flag referee decide|assistant decide wrong',
'var.e0':'var|what is var|var mean',
'var.e1':'var check|what can var check|var when|var offside|var penalty|var red|var goal|var check foul|var can',
'var.e2':'how does var work|var howdo|var screen|var referee screen|var check howdo',
'var.e3':'var decide|howlong var check|howlong var check take|can var decide referee|var who decide|who decides var referee|var howlong|var time',
'time.e0':'match howlong|how long match time|time half|time match|half howlong|halftime howlong|halftime|match time minute|halftime time|howlong half time|many time halftime half',
'time.e1':'why added|stopclock|does stopclock|added|added howlong|how is added time decided|added why time|added who decide|added mean',
'time.e2':'board added|referee time board more|board|board mean|added board more|added minutes more',
'time.e3':'half end penalty|time over penalty|penalty end half|penalty end match time|penalty time up',
'time.e4':'drinks|drinks howlong|drinks match|other breaks halftime',
'kickoff.e0':'when kickoff|kickoff|kickoff after goal who|restart goal|how restart goal|who kickoff goal|kickoff take',
'kickoff.e1':'toss|ends|ends halftime|why ends|toss win|toss decide|who toss start|which team start kickoff toss|toss kickoff|match start',
'kickoff.e2':'kickoff stand|where players stand kickoff|kickoff distance|kickoff own half',
'kickoff.e3':'kickoff twice|kickoff backwards|kickoff ball backwards can|kickoff howdo take|kickoff quick|kickoff pass',
'kickoff.f2':'score kickoff|score direct kickoff|goal kickoff direct',
'kickoff.e4':'dropball|dropball when|dropball howdo|dropball who|dropball distance|dropball mean',
'inout.e0':'ball out|half ball out|half ball out throwin|when ball out|out|ball line out|ball out line|ball out when line whole',
'inout.e1':'ball out air|ball air|out air line|ball touch ground out',
'inout.e2':'hitref|ball hitref|hitref ball what happens|ball hits post|ball goalpost out|ball hits corner flag corneflag|goalpost rebound ball|corneflag ball|ball goalpost',
'inout.e3':'ball out what restart|ball out lastdef|who ball endline|ball endline|ball out endline|ball out after|out restart|ball out who throw in corner goalkick|difference corner goalkick',
'goal.e0':'when goal|goal whole ball line|goal line|goal|goal out line|goal mean|goal count when',
'goal.e1':'goaltech|goal goaltech|endline|goaltech line',
'goal.e2':'goal not count when cancel|keeper score throwball|keeper throwball goal|keeper score hand|keeper score goal|can keeper score',
'goal.e3':'draw|match draw|extratime|extratime howlong|draw what happens|draw match win|extratime when|extratime time|extratime half',
'goal.e4':'shootout|draw after shootout what happens|how shootout|shootout howdo|shootout many|shootout win|draw shootout|shootout take many penalty',
'fouls.e0':'foul|what is foul|tackle|shoulder|shoulder foul|foul mean|tackle foul|foul tackle can|shoulder can|push foul',
'fouls.f0':'reckless|reckless card|foul card|reckless tackle card|reckless red|reckless yellow',
'fouls.e1':'yellow when|foul when card|what gives yellow card|dive|dive yellow|dive card|yellow waste|argue referee yellow|argue|argue referee card|yellow why|waste yellow card|waste|dive foul|dive mean',
'fouls.f2':'secondyellow|secondyellow mean|secondyellow red how many|secondyellow what happens|secondyellow red|secondyellow what happens|secondyellow card',
'fouls.e2':'handball|handball mean|when handball|handball deliberate|handball accident|handball rule|hand ball deliberate|handball shoulder|handball score|score hand|hand foul|handball foul|handball card|goal hand|handball goal',
'fouls.e3':'chance|chance red|foul chance red card|chance penalty|chance area yellow|chance foul|chance keeper|chance handball',
'fouls.e4':'keeper hold|keeper hold howlong|keeper hold eight|keeper eight|howlong keeper hold ball|keeper hold ball waste|keeper hold time|keeper waste|eight',
'fouls.e5':'backpass|keeper backpass|backpass keeper hold what happens|keeper pickup|keeper pickup backpass|keeper hand outside area|keeper hand|keeper handball|keeper outarea|keeper out area hand can|keeper hand outarea|keeper hand ball outarea|keeper hand hold ball outarea can|lastdef pass keeper pickup|keeper pickup throwin|keeper hold backpass|keeper pickup twice|keeper hand can|keeper hand pass|keeper leave area',
'freekick.e0':'freekick|freekick direct indirect|direct indirect|direct indirect difference|indirect|indirect mean|direct mean|freekick mean|freekick score direct|freekick goal direct|indirect score|armup|referee armup|armup mean|how signal indirect referee|referee hold armup mean|two kinds freekick',
'freekick.e1':'highfoot|highfoot foul|highfoot can|dangerous play indirect|indirect area|which foul indirect|foul freekick which|when freekick|indirect when|foul indirect|foul direct|freekick when foul|indirect foul when',
'freekick.e2':'freekick wall|wall|freekick distance|wall distance|wall freekick stand|freekick stand|wall attacker|distance ball',
'freekick.e3':'how freekick take|freekick quick|freekick take|freekick fake|freekick twice|freekick take wait whistle',
'freekick.e4':'freekick owngoal|owngoal|score owngoal freekick',
'penalty.e0':'when penalty|penalty|penalty mean|foul area penalty|foul area|penalty why|foul inside area|penalty given|handball area|handball penalty',
'penalty.e1':'penalty stand|where players stand penalty|penalty distance|penalty player stand area|penalty how far',
'penalty.e2':'penalty fake|penalty take kicker fake|penalty stop fake|fake|penalty take|penalty howdo take|penalty pass',
'penalty.e3':'penalty keeper|penalty keeper offline|penalty keeper line|keeper offline|penalty keeper move early|penalty keeper can',
'penalty.e4':'penalty rebound retake|penalty hit goalpost player score|penalty rebound twice hit|penalty rebound|penalty rebound score|penalty goalpost rebound|penalty goalpost|penalty miss rebound|penalty keeper rebound',
'penalty.e5':'penalty twice|penalty slip|penalty slip twice|penalty kicker twice|slip',
'penalty.e6':'penalty early|penalty early area player|penalty early area|early|penalty player early',
'throwin.e0':'when throwin|throwin|throwin mean|throwin who|ball out sideline|sideline',
'throwin.e1':'how throwin|throwin howdo|throwin take|throwin hand|throwin foot|throwin one hand|throwin line|throwball foot line|throwball line|foot line throwball can|throwin foot line|throwin body',
'throwin.e2':'throwin wrong|wrongthrow|wrong throwin what happens|throwin foul|throwin twice',
'throwin.e3':'throwball front|throwin distance|throwin stand|throwin stand distance|throwin player front',
'throwin.e4':'throwin score|throwin goal|score direct throwin|throwin goal direct|throwin owngoal',
'throwin.f2':'throwin waste|throwin howlong|throwin waste time',
'goalkick.e0':'when goalkick|goalkick|goalkick mean',
'goalkick.e1':'how goalkick|goalkick take|goalkick who take|goalkick smallbox|goalkick keeper take|goalkick pass',
'goalkick.e2':'goalkick in play|goalkick area leave|goalkick leave area|goalkick stand|goalkick distance|goalkick area player|goalkick out area|goalkick when area',
'goalkick.e3':'goalkick score|goalkick goal score|goalkick direct goal|goalkick owngoal',
'goalkick.f2':'goalkick waste|goalkick howlong|goalkick waste time corner|goalkick waste keeper',
'corner.e0':'when corner|corner|corner mean',
'corner.e1':'how corner|corner take|corner howdo|corneflag change|corner flag move corneflag',
'corner.e2':'corner distance|corner stand|corner defender distance',
'corner.e3':'corner score|corner direct goal|corner goal|corner score direct|corner goal direct',
'corner.e4':'corner twice|corner kicker twice|corner pass twice',
n4:'var secondyellow|var secondyellow|var yellow|var secondyellow red',
a1:'advantage chance card|advantage chance goal score card|chance advantage',
a2:'var wrong team card|card wrong player|var card wrong player',
a3:'friendly|friendly sub|friendly sub many',
a4:'fewer who win|fewer match end win|fewer match stop',
o0:'mouth|mouth red|mouth card',
o1:'walkoff|walkoff red|walkoff card|walkoff argue',
o2:'var corner|var check corner|var corner wrong',
o3:'bodycam|referee bodycam|referee camera',
'page.news':'season|what season|season change|season match',
'page.matches':'today|today match|today score|today match time|today win',
'page.check':'myvideo|myvideo offside|video offside check myvideo|offside check myvideo',
'page.referee':'quiz|quiz referee|quiz offside'};

/* ---------- reading ---------- */
const BN=/[\u0980-\u09ff]/;
const read=s=>String(s).normalize('NFC').toLowerCase().replace(/[\u200c\u200d]/g,'').replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/['’`]/g,'')
 .replace(/(\d)\.(\d)/g,'$1_$2').replace(/[^\p{L}\p{M}\p{N}_]+/gu,' ').replace(/_/g,'.').trim().split(' ').filter(Boolean);
/* Bangla adds endings to a word: গোলরক্ষকের, হাতে, বলটা */
const ENDS=new Set('ে টা টি কে ের টাকে টিকে গুলো এর র য় ও ই তে েও েই টার টির রা দের য়ের ায় েরা টায় েন'.normalize('NFC').split(' '));
const same=(w,v)=>w===v||(BN.test(v)?w.startsWith(v)&&(ENDS.has(w.slice(v.length))||v.length>4&&w.length-v.length<5):v.length>3&&/^[a-z]+$/.test(v)&&(w===v+'s'||w===v+'er'||w===v+'e'||w===v+'te'));
/* how many letters differ, counting two swapped letters as one. Stops counting above 2 */
function apart(a,b){
 if(Math.abs(a.length-b.length)>2)return 3;let p2,p=[...Array(b.length+1).keys()];
 for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],p2[j-2]+1)}p2=p;p=c}
 return p[b.length]}
const SAY=[];for(const [id,all] of Object.entries(WORDS))for(const v of[id,...all.split(',')]){const w=read(v);if(w.length)SAY.push([id,w,w.join('').length])}
SAY.sort((a,b)=>b[2]-a[2]||b[1].length-a[1].length);
const KNOWN=[...new Set(SAY.flatMap(s=>s[1]))].filter(w=>w.length>4);
const skip=w=>SKIP.has(w)||w.length<2||/^\d/.test(w);
const fix=w=>{
 if(skip(w)||w.length<5||SAY.some(s=>s[1].some(v=>same(w,v))))return w;
 let best=w,d=w.length>7?2.5:1.5;for(const k of KNOWN){if(BN.test(k)!==BN.test(w)||k[0]!==w[0])continue;const x=apart(w,k);if(x<d){d=x;best=k}}return best};
/* a question becomes a set of ideas, and the words nobody has taught it yet */
function ideas(text){
 const w=read(text).map(fix),got=new Set,odd=[];
 for(let i=0;i<w.length;){
  const s=SAY.find(([,v])=>v.length<=w.length-i&&v.every((x,j)=>same(w[i+j],x)));
  if(s&&!(s[1].length===1&&SKIP.has(w[i]))){got.add(s[0]);i+=s[1].length}else{if(!skip(w[i]))odd.push(w[i]);i++}}
 /* some ideas say two things */
 if(got.has('secondyellow'))got.delete('yellow');
 if(got.has('red')||got.has('yellow')||got.has('secondyellow'))got.delete('card');
 if(got.has('score'))got.delete('goal');
 if(got.delete('other'))odd.push('other','other');
 return{got,odd}}

/* ---------- finding ---------- */
const BOOK=Object.entries(PLACES).map(([id,q])=>({id,asks:q.split('|').map(x=>ideas(x).got)}));
const seen={};for(const b of BOOK)for(const i of new Set(b.asks.flatMap(a=>[...a])))seen[i]=(seen[i]||0)+1;
const worth=i=>(LIGHT[i]??1)*(1+Math.log(BOOK.length/(seen[i]||1))/3);
const total=s=>[...s].reduce((n,i)=>n+worth(i),0);
function rank({got,odd}){
 const mine=total(got)+Math.min(odd.length,3)*1.1;if(!got.size)return[];
 return BOOK.map(({id,asks})=>{let s=0;for(const a of asks){const both=total([...a].filter(i=>got.has(i)));s=Math.max(s,2*both/(mine+total(a)))}return{id,s}}).filter(x=>x.s>.2).sort((a,b)=>b.s-a.s)}
/* "And in a shoot-out?" carries on from the question before */
const MORE=/^(and|what about|how about|ok and|then|but|আর|তাহলে|তবে|ar|tahole)(?=\s)/i;
/* sure: the answer. near: a few parts that may be meant. none: the app does not cover it */
function find(text,before){
 let q=ideas(text);
 if(before&&MORE.test(text.trim())){const both={got:new Set([...before.got,...q.got]),odd:q.odd};if((rank(both)[0]?.s||0)>=Math.min(.6,rank(q)[0]?.s||0))q=both}
 const r=rank(q),top=r[0]?.s||0;
 /* one topic and several words it does not know: ask instead of answering */
 const thin=q.odd.includes('other')||q.odd.length>1&&[...q.got].filter(i=>(LIGHT[i]??1)>=.7).length<2;
 return{q,how:top>=.62&&!thin?'sure':top>=.36?'near':'none',list:r.filter(x=>x.s>=.36&&x.s>=top*.6).slice(0,4).map(x=>x.id),score:top}}
return{find,ideas,PLACES}})();
