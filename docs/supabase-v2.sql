-- Bergdeutsch, część 2: skrzynka słówek (R2), punkty znajomych (N3), powiadomienia o serii (N4).
-- Uruchamia się PO docs/supabase.sql. Tylko nowe obiekty "bergdeutsch_", można puszczać wielokrotnie.
-- Nie zmienia ani nie usuwa niczego, co już jest w bazie. Nic tajnego: klucze powstają w bazie i w funkcji, nie w tym pliku.
-- Uwaga: Supabase sam nadaje rolom anon i authenticated prawo do nowych tabel i funkcji, dlatego wszędzie jest jawne "revoke ... from anon".

-- ---------- R2: skrzynka słówek ----------
-- Klucz skrzynki służy tylko do dopisywania słów do jednego profilu. W bazie jest sam skrót (sha256), jeden klucz na profil.
create table if not exists public.bergdeutsch_klucze (
  profil text primary key check (length(profil) between 1 and 40),
  hash text not null unique check (length(hash) = 64),
  created_at timestamptz not null default now()
);
create table if not exists public.bergdeutsch_skrzynka (
  id bigint generated always as identity primary key,
  profil text not null check (length(profil) between 1 and 40),
  tekst text not null check (length(tekst) between 1 and 120),
  created_at timestamptz not null default now()
);
create unique index if not exists bergdeutsch_skrzynka_raz on public.bergdeutsch_skrzynka (profil, lower(tekst));
alter table public.bergdeutsch_klucze enable row level security;
alter table public.bergdeutsch_skrzynka enable row level security;
revoke all on public.bergdeutsch_klucze, public.bergdeutsch_skrzynka from public, anon, authenticated;

-- nowy klucz zastępuje poprzedni; apka wysyła klucz, który sama wylosowała
create or replace function public.bergdeutsch_skrzynka_klucz(kod text, profil text, klucz text) returns boolean
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare p_ text := profil;
begin
  perform public.bergdeutsch_sprawdz(kod);
  if klucz !~ '^[A-Za-z0-9_-]{32,64}$' then raise exception 'zle_dane'; end if;
  if not exists (select 1 from public.bergdeutsch_profile p where p.id = p_) then raise exception 'brak_profilu'; end if;
  insert into public.bergdeutsch_klucze as k (profil, hash) values (p_, encode(sha256(convert_to(klucz, 'UTF8')), 'hex'))
    on conflict (profil) do update set hash = excluded.hash, created_at = now();
  return true;
end $$;

-- wywołuje ją Skrót na iPhonie: bez wspólnego kodu, samym kluczem skrzynki. Zawsze zwraca zdanie, które Skrót pokazuje w powiadomieniu.
create or replace function public.bergdeutsch_skrzynka_dodaj(klucz text, tekst text) returns text
language plpgsql security definer set search_path = '' as $$
declare kto text; t text;
begin
  if length(coalesce(klucz, '')) not between 32 and 64 then return 'Zły klucz. Skopiuj go jeszcze raz z apki.'; end if;
  select k.profil into kto from public.bergdeutsch_klucze k where k.hash = encode(sha256(convert_to(klucz, 'UTF8')), 'hex');
  if kto is null then return 'Zły klucz. Skopiuj go jeszcze raz z apki.'; end if;
  t := btrim(regexp_replace(left(coalesce(tekst, ''), 2000), '[[:space:][:cntrl:]]+', ' ', 'g'), ' „”"“»«.,;:!?()');
  if t = '' or t ~* '^https?://' then return 'Brak słowa. Zaznacz słowo i dopiero wtedy udostępnij.'; end if;
  if length(t) > 120 then return 'Za długie. Zaznacz jedno słowo albo krótki zwrot.'; end if;
  perform pg_advisory_xact_lock(hashtext('bergdeutsch_skrzynka'));
  if (select count(*) from public.bergdeutsch_skrzynka s where s.profil = kto) >= 200 or (select count(*) from public.bergdeutsch_skrzynka) >= 5000 then
    return 'Skrzynka jest pełna. Otwórz Bergdeutsch, żeby odebrać słówka.';
  end if;
  insert into public.bergdeutsch_skrzynka (profil, tekst) values (kto, t) on conflict do nothing;
  return 'Bergdeutsch: ' || t;
end $$;

create or replace function public.bergdeutsch_skrzynka_pobierz(kod text, profil text) returns table (id bigint, tekst text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare p_ text := profil;
begin
  perform public.bergdeutsch_sprawdz(kod);
  return query select s.id, s.tekst from public.bergdeutsch_skrzynka s where s.profil = p_ order by s.id limit 200;
end $$;

-- apka kasuje dopiero to, co już zapisała u siebie
create or replace function public.bergdeutsch_skrzynka_odebrane(kod text, profil text, ids bigint[]) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare p_ text := profil;
begin
  perform public.bergdeutsch_sprawdz(kod);
  delete from public.bergdeutsch_skrzynka s where s.profil = p_ and s.id = any (ids[1:200]);
end $$;

-- ---------- N3: punkty znajomych ----------
-- suma S.xpd od podanego dnia (poniedziałek z telefonu) z zapisanych postępów; profile z PIN-em widzi tylko ich właściciel
create or replace function public.bergdeutsch_punkty(kod text, profil text, od date) returns table (id text, name text, pkt bigint)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare p_ text := profil;
begin
  perform public.bergdeutsch_sprawdz(kod);
  if od is null or od < current_date - 8 or od > current_date + 1 then raise exception 'zle_dane'; end if;
  return query select p.id, p.name, coalesce((select sum(least(100000, (p.data -> 'xpd' ->> d.k)::numeric))::bigint
      from (select to_char(od + i, 'YYYY-MM-DD') k from generate_series(0, 6) i) d
      where jsonb_typeof(p.data -> 'xpd' -> d.k) = 'number'), 0)
    from public.bergdeutsch_profile p where p.id = p_ or p.pin = '' order by 3 desc, 2;
end $$;

-- ---------- N4: powiadomienie o serii ----------
create table if not exists public.bergdeutsch_push (
  endpoint text primary key check (length(endpoint) <= 1000),
  profil text not null check (length(profil) between 1 and 40),
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{87}=?$'),
  auth text not null check (auth ~ '^[A-Za-z0-9_-]{22}(==)?$'),
  godzina time not null default '19:00',
  strefa text not null default 'Europe/Warsaw',
  ostatnio date,
  proba timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists bergdeutsch_push_profil on public.bergdeutsch_push (profil);
-- jeden wiersz: para kluczy VAPID (zakłada ją funkcja Edge) i hasło, którym harmonogram przedstawia się funkcji
create table if not exists public.bergdeutsch_push_konfig (
  id int primary key default 1 check (id = 1),
  vapid jsonb,
  tik text not null default (gen_random_uuid()::text || gen_random_uuid()::text)
);
insert into public.bergdeutsch_push_konfig (id) values (1) on conflict do nothing;
alter table public.bergdeutsch_push enable row level security;
alter table public.bergdeutsch_push_konfig enable row level security;
revoke all on public.bergdeutsch_push, public.bergdeutsch_push_konfig from public, anon, authenticated;
grant select, insert, update, delete on public.bergdeutsch_push, public.bergdeutsch_push_konfig to service_role;

-- zapis subskrypcji telefonu; adres musi należeć do znanej usługi push, bo funkcja Edge będzie się z nim łączyć
create or replace function public.bergdeutsch_push_zapisz(kod text, profil text, sub jsonb, godzina text, strefa text) returns boolean
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare p_ text := profil; e_ text := sub ->> 'endpoint'; g_ time; s_ text := strefa; tu timestamp; dzis date;
begin
  perform public.bergdeutsch_sprawdz(kod);
  if coalesce(godzina, '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'zle_dane'; end if;
  g_ := godzina::time;
  if coalesce(e_, '') !~ '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)+push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)+notify\.windows\.com)/[!-~]+$' then raise exception 'zle_dane'; end if;
  if not exists (select 1 from public.bergdeutsch_profile p where p.id = p_) then raise exception 'brak_profilu'; end if;
  if not exists (select 1 from pg_catalog.pg_timezone_names z where z.name = s_) then s_ := 'Europe/Warsaw'; end if;
  perform pg_advisory_xact_lock(hashtext('bergdeutsch_push'));
  if not exists (select 1 from public.bergdeutsch_push x where x.endpoint = e_) then
    if (select count(*) from public.bergdeutsch_push) >= 200 then raise exception 'pelny'; end if;
    -- najwyżej 5 urządzeń na profil: wypada najdawniej odświeżane
    delete from public.bergdeutsch_push x where x.endpoint in
      (select y.endpoint from public.bergdeutsch_push y where y.profil = p_ order by y.updated_at desc offset 4);
  end if;
  tu := now() at time zone s_;
  -- godzina już dziś minęła: pierwszy raz jutro
  dzis := case when tu::time >= g_ then tu::date end;
  insert into public.bergdeutsch_push as x (endpoint, profil, p256dh, auth, godzina, strefa, ostatnio)
    values (e_, p_, sub -> 'keys' ->> 'p256dh', sub -> 'keys' ->> 'auth', g_, s_, dzis)
    on conflict (endpoint) do update set profil = excluded.profil, p256dh = excluded.p256dh, auth = excluded.auth,
      godzina = excluded.godzina, strefa = excluded.strefa, updated_at = now(),
      ostatnio = case when x.godzina = excluded.godzina and x.strefa = excluded.strefa and x.profil = excluded.profil then x.ostatnio else excluded.ostatnio end;
  return true;
end $$;

create or replace function public.bergdeutsch_push_usun(kod text, endpoint text) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare e_ text := endpoint;
begin
  perform public.bergdeutsch_sprawdz(kod);
  delete from public.bergdeutsch_push x where x.endpoint = e_;
end $$;

-- ile dni z rzędu z celem, licząc do wczoraj (dzisiejszy dzień jeszcze trwa)
create or replace function public.bergdeutsch_seria(dane jsonb, dzis date) returns int
language plpgsql immutable set search_path = '' as $$
declare n int := 0;
begin
  while n < 4000 and coalesce(dane -> 'met', '{}'::jsonb) ? to_char(dzis - n - 1, 'YYYY-MM-DD') loop n := n + 1; end loop;
  return n;
end $$;

-- komu teraz przypomnieć: minęła godzina (najwyżej 2 h temu), dziś jeszcze nie wysłano, jest seria, a celu na dziś nie ma
create or replace function public.bergdeutsch_push_nalezne() returns table (endpoint text, dzien date, seria int)
language sql stable security definer set search_path = '' as $$
  select x.endpoint, x.tu::date, x.seria from (
    select s.endpoint, s.godzina, s.ostatnio, t.tu, p.data, public.bergdeutsch_seria(p.data, t.tu::date) seria
    from public.bergdeutsch_push s join public.bergdeutsch_profile p on p.id = s.profil
    cross join lateral (select now() at time zone s.strefa as tu) t
    where t.tu::time >= s.godzina and t.tu - (t.tu::date + s.godzina) < interval '2 hours' and s.ostatnio is distinct from t.tu::date
  ) x where x.seria > 0 and not coalesce(x.data -> 'met', '{}'::jsonb) ? to_char(x.tu::date, 'YYYY-MM-DD')
$$;

-- tylko dla funkcji Edge (service_role): bierze porcję i od razu oznacza ją jako wysłaną, więc nikt nie dostanie dwóch
create or replace function public.bergdeutsch_push_wez() returns table (endpoint text, p256dh text, auth text, seria int)
language sql security definer set search_path = '' as $$
  update public.bergdeutsch_push x set ostatnio = n.dzien
    from (select * from public.bergdeutsch_push_nalezne() limit 50) n
    where x.endpoint = n.endpoint and x.ostatnio is distinct from n.dzien
    returning x.endpoint, x.p256dh, x.auth, n.seria
$$;

-- próbne powiadomienie na jedno urządzenie, najwyżej raz na minutę
create or replace function public.bergdeutsch_push_proba(endpoint text) returns table (endpoint text, p256dh text, auth text)
language sql security definer set search_path = '' as $$
  update public.bergdeutsch_push x set proba = now()
    where x.endpoint = $1 and (x.proba is null or x.proba < now() - interval '1 minute')
    returning x.endpoint, x.p256dh, x.auth
$$;

-- klucze VAPID: pierwszy zapis wygrywa, kolejne wywołania dostają to, co już jest
create or replace function public.bergdeutsch_push_konfig_wez(nowe jsonb default null) returns table (vapid jsonb, tik text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
begin
  if nowe is not null then update public.bergdeutsch_push_konfig k set vapid = nowe where k.id = 1 and k.vapid is null; end if;
  return query select k.vapid, k.tik from public.bergdeutsch_push_konfig k where k.id = 1;
end $$;

-- harmonogram: budzi funkcję Edge tylko wtedy, gdy jest co wysłać. Wymaga rozszerzenia pg_net.
create or replace function public.bergdeutsch_push_tik() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.bergdeutsch_push_nalezne()) then return; end if;
  perform net.http_post(url := 'https://njlchhakwujlnazihoxh.supabase.co/functions/v1/bergdeutsch-push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-tik', (select k.tik from public.bergdeutsch_push_konfig k where k.id = 1)),
    body := '{"akcja":"tik"}'::jsonb);
end $$;

-- ---------- uprawnienia ----------
revoke execute on function public.bergdeutsch_skrzynka_klucz(text, text, text), public.bergdeutsch_skrzynka_dodaj(text, text), public.bergdeutsch_skrzynka_pobierz(text, text),
  public.bergdeutsch_skrzynka_odebrane(text, text, bigint[]), public.bergdeutsch_punkty(text, text, date), public.bergdeutsch_push_zapisz(text, text, jsonb, text, text),
  public.bergdeutsch_push_usun(text, text) from public;
grant execute on function public.bergdeutsch_skrzynka_klucz(text, text, text), public.bergdeutsch_skrzynka_dodaj(text, text), public.bergdeutsch_skrzynka_pobierz(text, text),
  public.bergdeutsch_skrzynka_odebrane(text, text, bigint[]), public.bergdeutsch_punkty(text, text, date), public.bergdeutsch_push_zapisz(text, text, jsonb, text, text),
  public.bergdeutsch_push_usun(text, text) to anon, authenticated;
revoke execute on function public.bergdeutsch_seria(jsonb, date), public.bergdeutsch_push_nalezne(), public.bergdeutsch_push_wez(), public.bergdeutsch_push_proba(text),
  public.bergdeutsch_push_konfig_wez(jsonb), public.bergdeutsch_push_tik() from public, anon, authenticated;
grant execute on function public.bergdeutsch_push_wez(), public.bergdeutsch_push_proba(text), public.bergdeutsch_push_konfig_wez(jsonb) to service_role;

-- ---------- harmonogram co 5 minut ----------
-- Działa tylko, gdy w projekcie są już rozszerzenia pg_cron i pg_net (Database → Extensions). Bez nich wypisuje uwagę;
-- po ich włączeniu wystarczy puścić ten plik jeszcze raz. Zadanie o tej samej nazwie jest nadpisywane, nie dublowane.
do $$
begin
  if (select count(*) from pg_extension where extname in ('pg_cron', 'pg_net')) = 2 then
    perform cron.schedule('bergdeutsch_push', '*/5 * * * *', 'select public.bergdeutsch_push_tik()');
  else
    raise notice 'bergdeutsch: brak pg_cron albo pg_net, harmonogram powiadomień nie został założony';
  end if;
end $$;

-- PostgREST ma od razu zobaczyć nowe funkcje
notify pgrst, 'reload schema';
