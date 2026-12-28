# Offside

A plain-language guide to football's rules in English and Bangla, for new fans and players. Based on the Laws of the Game 2026/27. It is not an official IFAB publication.

Live app: https://munim456.github.io/offside/. It installs from the browser on iPhone and Android, and works without internet.

## Files

- `index.html`, `app.css`, `app.js`: the app. There is no build step.
- `sw.js`: keeps the app on the device for offline use.
- `manifest.webmanifest`, `icon-*.png`, `screens/`: what phones show when the app is installed.
- `privacy.html`: the privacy page.
- `supabase/`: run the files in number order to create the tables, security rules and content.
- `vendor/`, `fonts/`: supabase-js (MIT) and Anek Bangla (SIL Open Font License), served from here so nothing depends on another site.

## Publishing a change

1. Change the files.
2. Change `VERSION` in `sw.js`. Without this, phones that already have the app keep the old version.
3. Push to `main`. GitHub Pages publishes it, and open apps offer an Update button.

Rules and quiz text can be edited in Supabase at any time, with no publishing.

## Data

The app reads its content from Supabase, and saves each visitor's quiz answers and language there. Visitors need no account and can only see their own data. Answers given offline wait on the device and are sent later.

The key in `app.js` is Supabase's publishable key, which is meant to be public. Never add a secret or `service_role` key to this repository.
