# Offside

A plain-language guide to football's rules in English and Bangla, for new fans and players. Based on the Laws of the Game 2026/27. It is not an official IFAB publication.

- `index.html` is the whole app. It needs no build step.
- `supabase/01_schema.sql` creates the tables and security rules, and `supabase/02_content.sql` loads the content.

The app reads its rules and quiz from Supabase, and saves each visitor's quiz answers and language choice there. Visitors need no account and can only see their own data. If Supabase can't be reached, the app shows the copy of the rules built into the page.

The key in `index.html` is Supabase's publishable key, which is meant to be public. Never add a secret or `service_role` key to this repository.
