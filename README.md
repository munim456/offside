<div align="center">

<img src="icon-192.png" width="88" alt="Offside icon: a white and maroon referee flag on maroon">

# Offside

**Football's rules made simple, in English and বাংলা.**

Watch every rule happen in a 3D stadium, make the referee's call, and build a World Cup team.

### [▶ Open the app](https://munim456.github.io/offside/)

[Install it](#install-it) · [What's inside](#whats-inside) · [Run it yourself](#run-it-yourself) · [বাংলা](#বাংলা)

<a href="https://munim456.github.io/offside/"><img src="docs/banner.webp" alt="The Offside home page: a striker in white runs with open arms after a goal"></a>

</div>

Offside is for new fans and players who want to understand the game without reading the full rule book. It follows the Laws of the Game 2026/27 and is free to use. You need a free account to play the quiz and to join the team game's leaderboard. Everything else works without one.

## What's inside

| | |
|---|---|
| **All the rules** | The 17 Laws and video review (VAR), each with a short 3D film and easy words. On phones without 3D, the films play as flat drawings. |
| **The offside rule** | Watch it from six cameras, tap a picture to play that moment, then drag the players yourself to see who is offside. |
| **Offside video check** | Give a clip, a photo or a direct video link. AI on your own device finds the players, draws the offside line and writes a report. |
| **Ask the referee** | Ask about any rule in your own words, in English, Bangla or Banglish. It answers from the app's own rules and opens the exact part. |
| **What just happened?** | Pick what you saw in a match, such as a cancelled goal or a red card, and find out why. |
| **You are the referee** | Watch a play and make the call. There are 7 easy, 10 medium and 15 hard questions. |
| **Win all seven** | Draw past World Cup squads from 1970 to 2026, pick your eleven, and try to win seven matches. You can also play a friend with a six-digit room code. |
| **New this season** | The 2026/27 rule changes in short. |

<table>
<tr>
<td align="center"><img src="docs/offside.webp" alt="The offside rule shown in a 3D stadium, with six camera buttons"><br><b>Offside in 3D</b></td>
<td align="center"><img src="docs/rules.webp" alt="The list of rules, each with a picture"><br><b>All the rules</b></td>
<td align="center"><img src="docs/quiz.webp" alt="The referee quiz with easy, medium and hard levels"><br><b>Referee quiz</b></td>
<td align="center"><img src="docs/game.webp" alt="The Win all seven game, with an empty 4-3-3 team on the pitch"><br><b>Win all seven</b></td>
<td align="center"><img src="docs/home-bangla.webp" alt="The home page in Bangla"><br><b>In Bangla</b></td>
</tr>
</table>

## Install it

- **iPhone or iPad:** open [the app](https://munim456.github.io/offside/) in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open [the app](https://munim456.github.io/offside/) in Chrome, then choose **Install app** or **Add to Home screen** in the menu. There is also an [APK to download](https://github.com/munim456/offside/releases/latest) for Android 7.0 or later.
- **Computer:** just open the link in your browser.

After the first visit, the rules and the solo game work without internet. So does the quiz once you are logged in. Logging in and playing a friend need a connection.

## বাংলা

অফসাইড ফুটবলের নিয়ম সহজ ভাষায় বোঝায়, বাংলা ও ইংরেজিতে। ৩ডি স্টেডিয়ামে প্রতিটি নিয়ম দেখুন, রেফারি হয়ে সিদ্ধান্ত দিন, আর পুরোনো বিশ্বকাপের খেলোয়াড় নিয়ে নিজের দল গড়ুন। কুইজ খেলতে আর দল গড়ার খেলার লিডারবোর্ডে নাম তুলতে ফ্রি অ্যাকাউন্ট লাগে, বাকি সব অ্যাকাউন্ট ছাড়াই চলে।

**[অ্যাপটি খুলুন](https://munim456.github.io/offside/)** ওপরে ডানদিকের **☰** মেনু খুলে **বাংলা** বোতামে চাপুন।

## Run it yourself

The app is plain HTML, CSS and JavaScript, with no framework and no build step. [three.js](https://threejs.org) draws the 3D stadium, [Supabase](https://supabase.com) holds the content and accounts, and GitHub Pages hosts it.

```sh
git clone https://github.com/munim456/offside.git
cd offside
python3 -m http.server 8000
```

Then open <http://localhost:8000>. This copy uses the live database, so quiz answers you give are saved there. To use your own Supabase project, run the files in `supabase/` in number order, turn on anonymous sign-ins, and change the address and key in `app.js`, and the address in `index.html`, `privacy.html` and `delete-account.html`.

### Tests

These need [Node.js](https://nodejs.org) and nothing else.

```sh
node tools/test_game.mjs   # the game's rules and difficulty
node tools/test_ask.mjs    # Ask the referee finds the right rule for 325 questions
node tools/test_quiz.mjs   # question counts, and that every picture agrees with its answer
node tools/test_check.mjs  # the offside sums of the video check
node tools/test_tactics.mjs # every tactics play is onside and at a real running speed
node tools/test_watch.mjs  # the video check finds the pass in made-up scenes
```

### Publishing a change

1. Change the files.
2. Change `VERSION` in `sw.js`. Without this, phones that already have the app keep the old version. A change to this README or `docs/` doesn't need it.
3. Push to `main`. GitHub Pages publishes it, and open apps offer an Update button.

Rules and quiz text can be edited in Supabase at any time, with no publishing. Each quiz question has a `level` (easy, medium or hard), and the app shows as many questions as a level has.

<details>
<summary><b>What each file does</b></summary>

<br>

- `index.html`, `app.css`, `app.js`: the app. There is no build step. `offside.css` is the look of the Offside page, and `SHOTS` in `app.js` holds its pictures and captions.
- The menu at the top right is the `MENU` list in `app.js`. Add a line there when the app gets a new page.
- `game.js`: the Seven Wins game. `squads.json` holds its World Cup squads and ratings, built by `tools/build_squads.py`. `node tools/test_game.mjs` checks the rules and the difficulty. Two people can also play each other in a room with a code (`supabase/05_rooms.sql`): the server picks one random number per match and both phones work out the same match from it, so raise `RULES` in `game.js` whenever the squads, ratings or game rules change, and `DATA` too if the squads or player order change.
- `art.js`, `art/`: the moving pictures. The stadium, players, ball and rule pictures are our own 3D renders. `art.js` draws players and the ball over them, and holds the camera numbers each stadium picture was rendered with.
- `films.js`: every rule as a short film: who stands where, who moves and what the captions say. `sim.js` plays the films as a 3D stadium with six cameras (three.js), and `films.js` draws them flat on phones without 3D. A step with `night:1` is played under the floodlights; the offside rule is.
- `explain.js`: the longer explanations under each film.
- `tools/art/`: the Blender (bpy) scripts that made the pictures.
- `tools/art/epic/`: makes the Home film (`art/hero-*`) with Blender 5.3 on a graphics card. `clips.mjs` takes the recorded runs out of `art/men-data.js`, `moves.py` holds the dribble and the special moves (overhead kick, knee slide), `drape.py` works out how the shirts and shorts hang and swing (run it for every shot before the film), `film.py` draws the four shots with the light effects, `join.py` joins them into one loop in 1080p and in a small size for slow internet and `poster.py` makes the still pictures; then `tools/art/night/fast.py` prepares the file for the web. The stadium comes from `tools/art/arena.py` and the players from `tools/art/men/` and `tools/art/night/`. The player is our own and is not a real person.
- `tools/art/night/`: made the Home film before this one, with Blender 5.3 on a graphics card: `act.mjs` moves the players, `film.py` draws the four shots, `encode.py` joins them, `fast.py` prepares the file for the web and `poster.py` makes the still pictures. They expect Blender and the MakeHuman assets in `local/3d/`, which is not in git.
- `tools/art/white/white.py`: the app uses white where it once had yellow. The older scripts still draw yellow shirts, so run this on their finished pictures or film frames. Only the real yellow card stays yellow.
- `tools/art/arena.py`, `tools/art/pins.py`: the night stadium under "Tap the pitch to find a rule" (`art/arena-*.webp`) and the 13 objects that stand on it (`art/pins.webp`). `arena.py` prints the camera numbers for `VIEW` in `art.js`; the places are in `SPOTS` in `app.js`.
- `tools/art/cta.py`: the two 3D pictures on the Home buttons (`art/cta-*.webp`).
- `men.js`, `art/men-data.js`, `art/man-*.webp`, `art/cloth.webp`, `art/crowd.webp`: the footballers in the 3D rules: three bodies with bones, and short recorded movements. `tools/art/men/` makes them.
- `quiz-bank.js`: the written quiz questions. The plays you watch are in `app.js`. After a change, `node tools/test_quiz.mjs` checks them and `node tools/quiz_sql.mjs` writes `supabase/15_quiz_bank_questions.sql` for the database. New questions added in Supabase (`quiz_bank`) reach every app without a new version.
- `account.js`, `account.css`: accounts (log in, sign up, password, account page), and the page that asks people to log in before the quiz. People who forget their password get an 8-digit code by email. Supabase sends it through the email account saved in its SMTP settings, with the text in `supabase/reset_email.html` (paste it into the "Reset password" template after changing it). If that email account stops working, set `EMAILS` to `false` in `account.js` to hide the reset.
- `matches.js`, `matches.css`: match scores and league tables for the top five European leagues and the Champions League. `supabase/08_scores.sql` collects them from [football-data.org](https://www.football-data.org) once a minute; the app only reads that copy. The steps to switch it on are at the top of that file. Every match has its own page with the referee, recent form, league position, top scorers and past meetings, collected by `supabase/09_match_details.sql`. Lineups, goals, cards, substitutions and match statistics come from Highlightly's free plan, collected by `supabase/10_lineups.sql`; its key is saved in the Vault as `highlightly_key`. The page must keep the line "Football data provided by the Football-Data.org API", and must not show club badges, which need each club's consent.
- `check.js`, `check.css`, `offside-ai.js`, `offside-watch.js`: the offside video check. `offside-watch.js` watches the clip: it follows the players, the ball and the camera with our own small finder (`vendor/ai/pitch.onnx`), and picks the pass, the player who gets it and the direction of attack. `offside-ai.js` finds people in that one picture with YOLOX-Nano, sorts them by shirt colour, finds the pitch lines and does the sums. `offside-angles.js` works out where everyone stood and shows the moment from three more angles with `sim.js`; it is a drawing and says so. `check.js` is the page. When the clip does not show enough, it says so and does not guess. Nothing is uploaded. `vendor/ai/` holds the model and its engine, downloaded the first time somebody uses the check. `art/check-demo.mp4` is our own 3D example.
- `ask.js`, `ask.css`, `ask-brain.js`: Ask the referee. `ask-brain.js` turns the words of a question into ideas and compares them with example questions for every part of the rules. It is not a language model: it runs on the device, sends nothing, and only shows text that is already in the app. When you add or reorder explanations in `explain.js`, update `PLACES` there too.
- `tactics-systems.js`, `tactics.js`, `tactics.css`: the tactics pages. `tactics-systems.js` holds the twelve famous systems: words, films, a question and the sources. `tactics.js` turns the short notation of the films into steps for `films.js` and draws the pages.
- `sw.js`: keeps the app on the device for offline use.
- `manifest.webmanifest`, `icon-*.png`, `screens/`: what phones show when the app is installed. `tools/art/icon/icon.py` makes the icon in 3D with Blender.
- `privacy.html`: the privacy page.
- `supabase/`: run the files in number order to create the tables, security rules and content.
- `vendor/`, `fonts/`: supabase-js (MIT), three.js (MIT), ONNX Runtime Web (MIT), YOLOX-Nano (Apache 2.0) and Anek Bangla (SIL Open Font License), served from here so nothing depends on another site.
- `docs/`: the pictures in this README.

</details>

## Leaderboard

`supabase/12_leaderboard.sql` keeps each registered player's strongest eleven, ranked by total team strength (the 11 ratings added together). The app sends the picked players and the database adds up their ratings from its own copy of the live `squads.json`, which it reads again every night. After publishing new ratings, run `select game.fetch_squads();` and ten seconds later `select game.store_squads();` in the SQL editor. Other players see only the shirt name, shirt number and strength. To take someone off the list, delete their row in `game_best`.

`supabase/13_safe_names.sql` keeps rude shirt names off the list. The database checks each name for bad words in English and Bangla, and players can report a name. Whoever reports a name stops seeing it, and after three reports nobody else sees it. Look at reports in the `reported_names` table, and set `decision` to `hide` or `show` to settle one.

## Privacy and data

The app reads its content from Supabase, and saves each visitor's quiz answers, language and game rooms there. Only the quiz and the game's leaderboard need an account, and people can only see their own data, except the shirt names, numbers and strengths on the leaderboard and the teams in a shared room. The app checks the login on the device; the database rules do not require it, except for the leaderboard. Creating an account keeps the answers they already gave. Answers given offline wait on the device and are sent later. The `login_history` table notes each sign up and login. Only the project owner can read it, in the Supabase dashboard.

The key in `app.js` is Supabase's publishable key, which is meant to be public. Never add a secret or `service_role` key to this repository.

Read the [privacy page](https://munim456.github.io/offside/privacy.html), or see [how to delete your account](https://munim456.github.io/offside/delete-account.html).

## Credits and licenses

This is not an official IFAB publication. In a match, the [official Laws of the Game](https://www.theifab.com/laws/latest/) and the referee decide.

**Libraries and font.** three.js and supabase-js (MIT), and Anek Bangla ([SIL Open Font License](fonts/OFL.txt)).

**Human models and movement.** The bodies, skins, hair and clothes in `art/men-data.js`, `art/man-*.webp`, `art/cloth.webp` and `art/crowd.webp`, and in the Home film, are made from the [MakeHuman](http://www.makehumancommunity.org) base mesh and assets, which their owners released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). We changed the clothes into a football kit. They are not modelled on any real player.

The running, kicking, walking and standing movements come from the Carnegie Mellon University motion capture database, which is free to use, also in commercial products. The data used in this project was obtained from [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu). The database was created with funding from NSF EIA-0196217. We used the BVH conversion by Bruce Hahne, and we changed the movements to fit our models.

**Finder for players and ball.** `vendor/ai/pitch.onnx` was trained by us on [football-players-detection](https://universe.roboflow.com/roboflow-jvuqo/football-players-detection-3zvbc) by Roboflow, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

**World Cup squads.** `squads.json` covers 1970 to 2022 from the [Fjelstul World Cup Database](https://www.github.com/jfjelstul/worldcup), © 2023 Joshua C. Fjelstul, Ph.D., [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/legalcode), and 2026 from the [FIFA World Cup 2026 Dataset](https://github.com/mominullptr/FIFA-World-Cup-2026-Dataset) and [openfootball](https://github.com/openfootball/worldcup.json), both CC0. The build checks that the two 2026 sources agree on every score and starting eleven. The ratings also use career awards: the Ballon d'Or rankings from [ballon-d-ata](https://github.com/SpoicyCurri/ballon-d-ata) (MIT) and the South American Footballer of the Year (`tools/south_america.csv`), both from Wikipedia, CC BY-SA 4.0. `squads.json` is shared under CC BY-SA 4.0. Changes: men's squads from 1970 only, players who appeared in a match only, with our own ratings added.
