-- Pile Poil · Pass Saison 1 : ce que les autres joueurs voient (badge Pass Or, titre, cadre, décor)
-- Lecture seule, ne renvoie que ces 4 champs, 50 pseudos max par appel.
create or replace function public.pp_looks(p_names text[])
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_object_agg(a.name_lower, jsonb_build_object(
      'g', case when a.save->'pass'->>'gold' = 'true' and a.save->'pass'->>'s' = '1' then 1 else 0 end,
      't', left(coalesce(a.save->'cos'->'eq'->>'titre', ''), 20),
      'c', left(coalesce(a.save->'cos'->'eq'->>'cadre', ''), 20),
      'd', left(coalesce(a.save->'cos'->'eq'->>'decor', ''), 20))), '{}'::jsonb)
  from accounts a
  where a.name_lower in (select lower(trim(n)) from unnest(p_names[1:50]) as n);
$$;
revoke all on function public.pp_looks(text[]) from public;
grant execute on function public.pp_looks(text[]) to anon, authenticated;
