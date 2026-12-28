# Offside

A plain-language guide to football's rules in English and Bangla, for new fans and players. Based on the Laws of the Game 2026/27. It is not an official IFAB publication.

Live app: https://munim456.github.io/offside/. It installs from the browser on iPhone and Android, and works without internet.

## Files

- `index.html`, `app.css`, `app.js`: the app. There is no build step.
- `game.js`: the Seven Wins game. `squads.json` holds its World Cup squads and ratings, built by `tools/build_squads.py`. `node tools/test_game.mjs` checks the rules and the difficulty. Two people can also play each other in a room with a code (`supabase/05_rooms.sql`): the server picks one random number per match and both phones work out the same match from it, so raise `RULES` in `game.js` whenever the squads, ratings or game rules change, and `DATA` too if the squads or player order change.
- `art.js`, `art/`: the moving pictures. The stadium, players, ball and rule pictures are our own 3D renders. `art.js` draws players and the ball over them, and holds the camera numbers each stadium picture was rendered with.
- `films.js`: every rule as a short film: who stands where, who moves and what the captions say. `sim.js` plays the films as a 3D stadium with six cameras (three.js), and `films.js` draws them flat on phones without 3D. A step with `night:1` is played under the floodlights; the offside rule is.
- `explain.js`: the longer explanations under each film.
- `tools/art/`: the Blender (bpy) scripts that made the pictures.
- `tools/art/night/`: makes the Home film (`art/hero-*`) with Blender 5.3 on a graphics card: `act.mjs` moves the players, `film.py` draws the four shots, `encode.py` joins them, `fast.py` prepares the file for the web and `poster.py` makes the still pictures. They expect Blender and the MakeHuman assets in `local/3d/`, which is not in git.
- `men.js`, `art/men-data.js`, `art/man-*.webp`, `art/cloth.webp`, `art/crowd.webp`: the footballers in the 3D rules: three bodies with bones, and short recorded movements. `tools/art/men/` makes them.
- `account.js`, `account.css`: optional accounts (log in, sign up, password, account page). Password reset by email is hidden until Supabase has its own email sender; then set `EMAILS` to `true` in `account.js`.
- `sw.js`: keeps the app on the device for offline use.
- `manifest.webmanifest`, `icon-*.png`, `screens/`: what phones show when the app is installed.
- `privacy.html`: the privacy page.
- `supabase/`: run the files in number order to create the tables, security rules and content.
- `vendor/`, `fonts/`: supabase-js (MIT), three.js (MIT) and Anek Bangla (SIL Open Font License), served from here so nothing depends on another site.

## Publishing a change

1. Change the files.
2. Change `VERSION` in `sw.js`. Without this, phones that already have the app keep the old version.
3. Push to `main`. GitHub Pages publishes it, and open apps offer an Update button.

Rules and quiz text can be edited in Supabase at any time, with no publishing. Each quiz question has a `level` (easy, medium or hard), and the app shows as many questions as a level has. `node tools/test_quiz.mjs` checks the copy inside the app: 7, 10 and 15 questions, and that every picture agrees with its answer.

## Human models and movement

The bodies, skins, hair and clothes in `art/men-data.js`, `art/man-*.webp`, `art/cloth.webp` and `art/crowd.webp`, and in the Home film, are made from the [MakeHuman](http://www.makehumancommunity.org) base mesh and assets, which their owners released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). We changed the clothes into a football kit. They are not modelled on any real player.

The running, kicking, walking and standing movements come from the Carnegie Mellon University motion capture database, which is free to use, also in commercial products. The data used in this project was obtained from [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu). The database was created with funding from NSF EIA-0196217. We used the BVH conversion by Bruce Hahne, and we changed the movements to fit our models.

## Squad data license

`squads.json` covers 1970 to 2022 from the [Fjelstul World Cup Database](https://www.github.com/jfjelstul/worldcup), © 2023 Joshua C. Fjelstul, Ph.D., [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/legalcode), and 2026 from the [FIFA World Cup 2026 Dataset](https://github.com/mominullptr/FIFA-World-Cup-2026-Dataset) and [openfootball](https://github.com/openfootball/worldcup.json), both CC0. The build checks that the two 2026 sources agree on every score and starting eleven. The ratings also use career awards: the Ballon d'Or rankings from [ballon-d-ata](https://github.com/SpoicyCurri/ballon-d-ata) (MIT) and the South American Footballer of the Year (`tools/south_america.csv`), both from Wikipedia, CC BY-SA 4.0. `squads.json` is shared under CC BY-SA 4.0. Changes: men's squads from 1970 only, players who appeared in a match only, with our own ratings added.

## Data

The app reads its content from Supabase, and saves each visitor's quiz answers, language and game rooms there. Visitors need no account and can only see their own data. Creating an account keeps the answers they already gave. Answers given offline wait on the device and are sent later. The `login_history` table notes each sign up and login. Only the project owner can read it, in the Supabase dashboard.

The key in `app.js` is Supabase's publishable key, which is meant to be public. Never add a secret or `service_role` key to this repository.
