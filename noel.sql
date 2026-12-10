-- =====================================================================
--  PILE POIL — LE GRAND CHANTIER DE NOËL (décembre 2026)
--  · le sapin de toute la France : tonnes posées par tous les joueurs
--  · la Coupe des villes : points par ville
--  · les cadeaux entre amis : liens à usage unique, 3 envois par jour
--  À exécuter une fois dans Supabase (SQL Editor). Peut être relancé sans risque.
-- =====================================================================

create table if not exists noel_state (
  id int primary key default 1 check (id = 1),
  tonnes bigint not null default 0,
  objectif bigint not null default 25000,
  updated_at timestamptz not null default now()
);
insert into noel_state (id) values (1) on conflict (id) do nothing;

create table if not exists noel_villes (
  ville text primary key,
  pts bigint not null default 0,
  joueurs int not null default 0
);
insert into noel_villes (ville) values ('Rouen'), ('Le Havre'), ('Évreux'), ('Vernon'), ('Caen'), ('Paris'), ('Autre ville')
on conflict (ville) do nothing;

create table if not exists noel_joueurs (
  pid text primary key,
  ville text references noel_villes (ville),
  tonnes int not null default 0,
  day date,
  day_t int not null default 0,
  gifts_day date,
  gifts_n int not null default 0,
  claims_day date,
  claims_n int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists noel_cadeaux (
  code text primary key,
  from_pid text not null,
  from_name text not null,
  kind text not null check (kind in ('bonnet', 'pieces', 'sucre')),
  msg smallint not null default 0 check (msg between 0 and 3),
  created_at timestamptz not null default now(),
  claimed_by text,
  claimed_at timestamptz
);

-- accès uniquement par les fonctions ci-dessous
alter table noel_state enable row level security;
alter table noel_villes enable row level security;
alter table noel_joueurs enable row level security;
alter table noel_cadeaux enable row level security;

-- ---------- lecture : sapin, villes, ma part ----------
create or replace function noel_status(p_pid text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s noel_state; j noel_joueurs; tot int; above int;
begin
  select * into s from noel_state where id = 1;
  select * into j from noel_joueurs where pid = p_pid;
  select count(*) into tot from noel_joueurs where tonnes > 0;
  select count(*) into above from noel_joueurs where tonnes > coalesce(j.tonnes, 0);
  return jsonb_build_object(
    'tonnes', s.tonnes, 'objectif', s.objectif,
    'villes', (select coalesce(jsonb_agg(jsonb_build_object('v', ville, 'p', pts, 'n', joueurs) order by pts desc, (ville = 'Autre ville'), ville), '[]'::jsonb) from noel_villes),
    'ville', j.ville, 'mes_t', coalesce(j.tonnes, 0), 'rang', above + 1, 'total', tot,
    'gifts_left', case when j.gifts_day = current_date then greatest(0, 3 - j.gifts_n) else 3 end);
end $$;

-- ---------- choisir sa ville (une seule fois) ----------
create or replace function noel_ville(p_pid text, p_ville text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare cur text;
begin
  if p_pid is null or length(p_pid) < 8 then raise exception 'Joueur inconnu'; end if;
  if not exists (select 1 from noel_villes where ville = p_ville) then raise exception 'Ville inconnue'; end if;
  select ville into cur from noel_joueurs where pid = p_pid;
  if cur is not null then return noel_status(p_pid); end if;
  insert into noel_joueurs (pid, ville) values (p_pid, p_ville)
  on conflict (pid) do update set ville = excluded.ville, updated_at = now();
  update noel_villes set joueurs = joueurs + 1 where ville = p_ville;
  return noel_status(p_pid);
end $$;

-- ---------- ajouter ses tonnes (envoi groupé) et ses nouvelles étoiles ----------
create or replace function noel_add(p_pid text, p_t integer, p_st integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare j noel_joueurs; t int; st int;
begin
  if p_pid is null or length(p_pid) < 8 then raise exception 'Joueur inconnu'; end if;
  t := least(greatest(coalesce(p_t, 0), 0), 400);       -- 400 t maximum par envoi
  st := least(greatest(coalesce(p_st, 0), 0), 6);
  insert into noel_joueurs (pid) values (p_pid) on conflict (pid) do nothing;
  select * into j from noel_joueurs where pid = p_pid for update;
  if j.day is distinct from current_date then j.day_t := 0; end if;
  t := least(t, greatest(0, 3000 - j.day_t));             -- 3 000 t maximum par joueur et par jour
  update noel_joueurs set tonnes = tonnes + t, day = current_date, day_t = j.day_t + t, updated_at = now() where pid = p_pid;
  if t > 0 then update noel_state set tonnes = tonnes + t, updated_at = now() where id = 1; end if;
  if j.ville is not null and (t > 0 or st > 0) then update noel_villes set pts = pts + t * 10 + st * 100 where ville = j.ville; end if;
  return noel_status(p_pid);
end $$;

-- ---------- cadeaux entre amis ----------
create or replace function noel_gift_create(p_pid text, p_name text, p_kind text, p_msg integer, p_token uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare j noel_joueurs; n text := left(coalesce(nullif(trim(p_name), ''), 'Un ami'), 16); v_code text; tries int := 0;
begin
  if p_pid is null or length(p_pid) < 8 then raise exception 'Joueur inconnu'; end if;
  if p_kind not in ('bonnet', 'pieces', 'sucre') then raise exception 'Cadeau inconnu'; end if;
  if not name_allowed(n, p_token) then n := 'Un ami'; end if;
  insert into noel_joueurs (pid) values (p_pid) on conflict (pid) do nothing;
  select * into j from noel_joueurs where pid = p_pid for update;
  if j.gifts_day is distinct from current_date then j.gifts_n := 0; end if;
  if j.gifts_n >= 3 then raise exception 'Tu as déjà offert 3 cadeaux aujourd''hui : reviens demain !'; end if;
  loop
    v_code := upper(substr(md5(random()::text || clock_timestamp()::text || p_pid), 1, 8));
    exit when not exists (select 1 from noel_cadeaux c where c.code = v_code);
    tries := tries + 1; if tries > 5 then raise exception 'Réessaie'; end if;
  end loop;
  insert into noel_cadeaux (code, from_pid, from_name, kind, msg) values (v_code, p_pid, n, p_kind, least(greatest(coalesce(p_msg, 0), 0), 3));
  update noel_joueurs set gifts_day = current_date, gifts_n = j.gifts_n + 1, updated_at = now() where pid = p_pid;
  return jsonb_build_object('code', v_code, 'left', 3 - (j.gifts_n + 1));
end $$;

create or replace function noel_gift_get(p_code text)
returns jsonb language sql security definer set search_path = public as $$
  select jsonb_build_object('from', from_name, 'kind', kind, 'msg', msg, 'claimed', claimed_by is not null)
  from noel_cadeaux where code = upper(p_code);
$$;

create or replace function noel_gift_claim(p_code text, p_pid text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g noel_cadeaux; j noel_joueurs;
begin
  if p_pid is null or length(p_pid) < 8 then raise exception 'Joueur inconnu'; end if;
  select * into g from noel_cadeaux where code = upper(p_code) for update;
  if not found then raise exception 'Cadeau introuvable'; end if;
  if g.claimed_by = p_pid then return jsonb_build_object('kind', g.kind, 'from', g.from_name, 'again', true); end if;
  if g.claimed_by is not null then raise exception 'Ce cadeau a déjà été ouvert'; end if;
  if g.from_pid = p_pid then raise exception 'Tu ne peux pas ouvrir ton propre cadeau : envoie-le à un ami !'; end if;
  insert into noel_joueurs (pid) values (p_pid) on conflict (pid) do nothing;
  select * into j from noel_joueurs where pid = p_pid for update;
  if j.claims_day is distinct from current_date then j.claims_n := 0; end if;
  if j.claims_n >= 3 then raise exception 'Tu as déjà ouvert 3 cadeaux aujourd''hui : garde celui-ci pour demain !'; end if;
  update noel_cadeaux set claimed_by = p_pid, claimed_at = now() where code = g.code;
  update noel_joueurs set claims_day = current_date, claims_n = j.claims_n + 1, updated_at = now() where pid = p_pid;
  return jsonb_build_object('kind', g.kind, 'from', g.from_name, 'again', false);
end $$;

revoke all on function noel_status(text) from public;
revoke all on function noel_ville(text, text) from public;
revoke all on function noel_add(text, integer, integer) from public;
revoke all on function noel_gift_create(text, text, text, integer, uuid) from public;
revoke all on function noel_gift_get(text) from public;
revoke all on function noel_gift_claim(text, text) from public;
grant execute on function noel_status(text) to anon, authenticated;
grant execute on function noel_ville(text, text) to anon, authenticated;
grant execute on function noel_add(text, integer, integer) to anon, authenticated;
grant execute on function noel_gift_create(text, text, text, integer, uuid) to anon, authenticated;
grant execute on function noel_gift_get(text) to anon, authenticated;
grant execute on function noel_gift_claim(text, text) to anon, authenticated;

-- Pour changer l'objectif du sapin plus tard (sans republier le jeu) :
--   update noel_state set objectif = 40000 where id = 1;
