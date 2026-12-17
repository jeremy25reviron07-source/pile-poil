-- Pile Poil · site vitrine : nombre total de joueurs (appareils ayant lancé au moins un chantier, robots exclus)
create or replace function public.site_stats_get()
returns json
language sql
stable
security definer
set search_path to 'public'
as $function$
  select json_build_object(
    'parties', (select v from site_stats where k = 'parties'),
    'auj', coalesce((select v from site_stats_day where k = 'chantiers' and day = (now() at time zone 'Europe/Paris')::date), 0),
    'chantiers', (select v from site_stats where k = 'chantiers'),
    'tonnes', (select v from site_stats where k = 'tonnes'),
    'enLigne', (select count(*) from site_presence where seen > now() - interval '2 minutes'),
    'installs', (select count(*) from site_installs),
    'joueurs', (select count(distinct did) from track where ev in ('start', 'win'))
  );
$function$;
