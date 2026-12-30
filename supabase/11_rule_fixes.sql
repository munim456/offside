-- Rule wording fixes, 2026/27. The live app shows this text at once, so run it only when the matching app version is published.
-- Safe to run again. Stops without changing anything if a row is missing.
begin;
do $$
declare n int;
begin
 update public.match_moment_reasons set
  text_en = 'The kicker''s team-mate ran in too early and clearly put the goalkeeper off, and the ball went in.',
  text_bn = 'কিকারের সতীর্থ আগেই ঢুকে স্পষ্টভাবে গোলরক্ষকের অসুবিধা করেছে, আর বল জালে গেছে।'
 where moment_slug = 'penalty-retaken' and sort_order = 2;
 get diagnostics n = row_count;
 if n <> 1 then raise exception 'penalty-retaken: % rows', n; end if;
 update public.quiz_questions set
  question_bn = 'শট পোস্টে লেগে ফিরে আসে এমন আক্রমণকারীর কাছে, যে শটের মুহূর্তে ডিফেন্ডারদের পেছনে ছিল। সে গোল করে।'
 where slug = 'rebound-off-post';
 get diagnostics n = row_count;
 if n <> 1 then raise exception 'rebound-off-post: % rows', n; end if;
end $$;
commit;
