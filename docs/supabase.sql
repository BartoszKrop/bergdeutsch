-- Bergdeutsch: profile i postępy w chmurze. Wklej całość w Supabase → SQL Editor → Run.
-- Można w istniejącym projekcie: wszystko ma przedrostek "bergdeutsch_" i nie dotyka innych tabel.
-- PRZED uruchomieniem zmień kod w ostatniej linii. Kod wpisuje się raz na każdym urządzeniu.

create table if not exists public.bergdeutsch_profile (
  id text primary key,
  name text not null check (length(name) between 1 and 24),
  pin text not null default '',
  data jsonb not null default '{}'::jsonb,
  rev bigint not null default 1,
  updated_at timestamptz not null default now()
);
create table if not exists public.bergdeutsch_kod (id int primary key default 1 check (id = 1), hash text not null);

-- tabele są zamknięte: z zewnątrz działają tylko funkcje poniżej i tylko z dobrym kodem
alter table public.bergdeutsch_profile enable row level security;
alter table public.bergdeutsch_kod enable row level security;
revoke all on public.bergdeutsch_profile, public.bergdeutsch_kod from anon, authenticated;

create or replace function public.bergdeutsch_sprawdz(kod text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.bergdeutsch_kod k where k.hash = encode(sha256(convert_to(kod, 'UTF8')), 'hex')) then
    perform pg_sleep(1);
    raise exception 'zly_kod';
  end if;
end $$;

create or replace function public.bergdeutsch_lista(kod text) returns table (id text, name text, pin text, rev bigint)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bergdeutsch_sprawdz(kod);
  return query select p.id, p.name, p.pin, p.rev from public.bergdeutsch_profile p order by p.name;
end $$;

-- dane wracają tylko wtedy, gdy na serwerze jest nowsza wersja niż "znana"
create or replace function public.bergdeutsch_wczytaj(kod text, profil text, znana bigint) returns table (data jsonb, rev bigint)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bergdeutsch_sprawdz(kod);
  return query select case when p.rev = znana then null else p.data end, p.rev from public.bergdeutsch_profile p where p.id = profil;
end $$;

-- nazwa i PIN zapisują się tylko przy zakładaniu (PIN zmienia osobna funkcja, żeby stare urządzenie go nie cofnęło);
-- zwraca nowy numer wersji albo null, gdy ktoś zapisał wcześniej (apka wtedy łączy zmiany i próbuje jeszcze raz)
create or replace function public.bergdeutsch_zapisz(kod text, profil text, nazwa text, pin_ text, dane jsonb, znana bigint) returns bigint
language plpgsql security definer set search_path = '' as $$
declare nowa bigint;
begin
  perform public.bergdeutsch_sprawdz(kod);
  if pg_column_size(dane) > 5000000 then raise exception 'za_duze'; end if;
  if znana = 0 then
    if (select count(*) from public.bergdeutsch_profile) >= 50 then raise exception 'za_duzo_profili'; end if;
    insert into public.bergdeutsch_profile as p (id, name, pin, data) values (profil, nazwa, coalesce(pin_, ''), dane)
      on conflict do nothing returning p.rev into nowa;
  else
    update public.bergdeutsch_profile p set data = dane, rev = p.rev + 1, updated_at = now()
      where p.id = profil and p.rev = znana returning p.rev into nowa;
  end if;
  return nowa;
end $$;

create or replace function public.bergdeutsch_pin(kod text, profil text, pin_ text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bergdeutsch_sprawdz(kod);
  update public.bergdeutsch_profile p set pin = coalesce(pin_, '') where p.id = profil;
end $$;

create or replace function public.bergdeutsch_usun(kod text, profil text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bergdeutsch_sprawdz(kod);
  delete from public.bergdeutsch_profile p where p.id = profil;
end $$;

revoke execute on function public.bergdeutsch_sprawdz(text) from public, anon, authenticated;
revoke execute on function public.bergdeutsch_lista(text), public.bergdeutsch_wczytaj(text, text, bigint), public.bergdeutsch_zapisz(text, text, text, text, jsonb, bigint),
  public.bergdeutsch_pin(text, text, text), public.bergdeutsch_usun(text, text) from public;
grant execute on function public.bergdeutsch_lista(text), public.bergdeutsch_wczytaj(text, text, bigint), public.bergdeutsch_zapisz(text, text, text, text, jsonb, bigint),
  public.bergdeutsch_pin(text, text, text), public.bergdeutsch_usun(text, text) to anon, authenticated;

-- Wspólne uzupełnienia słownika (js/wspolne.js): słowa, których nie ma w paczce data/slownik; apka pobiera tylko różnicę.
create table if not exists public.bergdeutsch_hasla (
  k text primary key check (length(k) between 2 and 80),
  w jsonb not null check (length(w::text) <= 2000),
  src text not null check (src in ('maszyna', 'wikislownik', 'reczne')),
  updated_at timestamptz not null default now()
);
create index if not exists bergdeutsch_hasla_czas on public.bergdeutsch_hasla (updated_at);
-- czego szukano i nie znaleziono: lista do uzupełnienia paczki
create table if not exists public.bergdeutsch_braki (
  q text primary key check (length(q) between 2 and 60),
  ile int not null default 1,
  ostatnio timestamptz not null default now()
);
alter table public.bergdeutsch_hasla enable row level security;
alter table public.bergdeutsch_braki enable row level security;
revoke all on public.bergdeutsch_hasla, public.bergdeutsch_braki from anon, authenticated;

create or replace function public.bergdeutsch_hasla_od(kod text, od timestamptz) returns table (k text, w jsonb, src text, updated_at timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bergdeutsch_sprawdz(kod);
  return query select h.k, h.w, h.src, h.updated_at from public.bergdeutsch_hasla h where h.updated_at > coalesce(od, '-infinity'::timestamptz) order by h.updated_at limit 5000;
end $$;

-- lepsze źródło zastępuje gorsze (maszyna < wikislownik < reczne); ręczne można poprawić ręcznym
create or replace function public.bergdeutsch_hasla_dodaj(kod text, wpisy jsonb) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  perform public.bergdeutsch_sprawdz(kod);
  if jsonb_typeof(wpisy) <> 'array' or jsonb_array_length(wpisy) > 100 then raise exception 'zle_dane'; end if;
  if (select count(*) from public.bergdeutsch_hasla) >= 20000 then raise exception 'pelny'; end if;
  insert into public.bergdeutsch_hasla as h (k, w, src)
    select distinct on (e ->> 'k') e ->> 'k', e -> 'w', e ->> 'src' from jsonb_array_elements(wpisy) e
    where length(e ->> 'k') between 2 and 80 and jsonb_typeof(e -> 'w') = 'object' and length((e -> 'w')::text) <= 2000
      and coalesce(e -> 'w' ->> 'de', '') <> '' and coalesce(e -> 'w' ->> 'pl', '') <> '' and e ->> 'src' in ('maszyna', 'wikislownik', 'reczne')
  on conflict on constraint bergdeutsch_hasla_pkey do update set w = excluded.w, src = excluded.src, updated_at = now()
    where h.w is distinct from excluded.w and (excluded.src = 'reczne'
      or array_position(array['maszyna', 'wikislownik', 'reczne'], excluded.src) > array_position(array['maszyna', 'wikislownik', 'reczne'], h.src));
  get diagnostics n = row_count; return n;
end $$;

create or replace function public.bergdeutsch_braki_dodaj(kod text, slowa text[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bergdeutsch_sprawdz(kod);
  if (select count(*) from public.bergdeutsch_braki) >= 5000 then return; end if;
  insert into public.bergdeutsch_braki as b (q) select distinct lower(trim(s)) from unnest(slowa[1:50]) s where length(trim(s)) between 2 and 60
  on conflict on constraint bergdeutsch_braki_pkey do update set ile = b.ile + 1, ostatnio = now();
end $$;

revoke execute on function public.bergdeutsch_hasla_od(text, timestamptz), public.bergdeutsch_hasla_dodaj(text, jsonb), public.bergdeutsch_braki_dodaj(text, text[]) from public;
grant execute on function public.bergdeutsch_hasla_od(text, timestamptz), public.bergdeutsch_hasla_dodaj(text, jsonb), public.bergdeutsch_braki_dodaj(text, text[]) to anon, authenticated;

-- @@POKOJE: wspólna gra i wspólne zestawy (js/razem*.js). dane = zadania, gracze = {id profilu: {n: imię, ...stan}}.
-- Każdy dopisuje tylko swój stan (scalany po stronie bazy), więc dwie osoby nie nadpisują się nawzajem.
create table if not exists public.bergdeutsch_pokoje (
  id text primary key check (id ~ '^[A-Z]{4}$'),
  typ text not null constraint bergdeutsch_pokoje_typ_check check (typ in ('pojedynek', 'zestaw', 'bomba', 'kategorie', 'tabu')),
  autor text not null,
  dane jsonb not null check (length(dane::text) <= 30000),
  gracze jsonb not null default '{}'::jsonb,
  start timestamptz,
  rev bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- istniejąca tabela: nowe rodzaje gier
alter table public.bergdeutsch_pokoje drop constraint if exists bergdeutsch_pokoje_typ_check;
alter table public.bergdeutsch_pokoje add constraint bergdeutsch_pokoje_typ_check check (typ in ('pojedynek', 'zestaw', 'bomba', 'kategorie', 'tabu'));
create index if not exists bergdeutsch_pokoje_czas on public.bergdeutsch_pokoje (updated_at);
alter table public.bergdeutsch_pokoje enable row level security;
revoke all on public.bergdeutsch_pokoje from anon, authenticated;

create or replace function public.bergdeutsch_pokoj_nowy(kod text, profil text, nazwa text, typ_ text, dane_ jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare nowy text; lit constant text := 'ABCDEFGHJKLMNPRSTUWXYZ';
begin
  perform public.bergdeutsch_sprawdz(kod);
  if length(coalesce(profil, '')) not between 1 and 40 or length(coalesce(nazwa, '')) not between 1 and 24 then raise exception 'zle_dane'; end if;
  delete from public.bergdeutsch_pokoje p where p.updated_at < now() - interval '60 days';
  if (select count(*) from public.bergdeutsch_pokoje) >= 2000 then raise exception 'pelny'; end if;
  for i in 1..20 loop
    select string_agg(substr(lit, 1 + floor(random() * length(lit))::int, 1), '') into nowy from generate_series(1, 4);
    insert into public.bergdeutsch_pokoje as p (id, typ, autor, dane, gracze)
      values (nowy, typ_, profil, dane_, jsonb_build_object(profil, jsonb_build_object('n', nazwa))) on conflict do nothing;
    if found then return nowy; end if;
  end loop;
  raise exception 'pelny';
end $$;

-- wiersz wraca tylko wtedy, gdy zmienił się od wersji "znana"; teraz = zegar bazy, wspólny dla wszystkich telefonów
create or replace function public.bergdeutsch_pokoj_czytaj(kod text, pokoj text, znana bigint) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare w public.bergdeutsch_pokoje;
begin
  perform public.bergdeutsch_sprawdz(kod);
  select * into w from public.bergdeutsch_pokoje p where p.id = pokoj;
  if not found then return jsonb_build_object('brak', true); end if;
  if w.rev = znana then return jsonb_build_object('rev', w.rev, 'teraz', clock_timestamp()); end if;
  return to_jsonb(w) || jsonb_build_object('teraz', clock_timestamp());
end $$;

create or replace function public.bergdeutsch_pokoj_stan(kod text, pokoj text, profil text, nazwa text, stan jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w public.bergdeutsch_pokoje;
begin
  perform public.bergdeutsch_sprawdz(kod);
  if jsonb_typeof(stan) <> 'object' or length(stan::text) > 40000 or length(coalesce(profil, '')) not between 1 and 40 or length(coalesce(nazwa, '')) not between 1 and 24 then raise exception 'zle_dane'; end if;
  select * into w from public.bergdeutsch_pokoje p where p.id = pokoj for update;
  if not found then return jsonb_build_object('brak', true); end if;
  if not w.gracze ? profil and (select count(*) from jsonb_object_keys(w.gracze)) >= 8 then return jsonb_build_object('pelny', true); end if;
  stan := coalesce(w.gracze -> profil, '{}'::jsonb) || stan || jsonb_build_object('n', nazwa);
  if length(stan::text) > 80000 then raise exception 'za_duze'; end if;
  update public.bergdeutsch_pokoje p set gracze = p.gracze || jsonb_build_object(profil, stan), rev = p.rev + 1, updated_at = now()
    where p.id = pokoj returning * into w;
  return to_jsonb(w) || jsonb_build_object('teraz', clock_timestamp());
end $$;

create or replace function public.bergdeutsch_pokoj_start(kod text, pokoj text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w public.bergdeutsch_pokoje;
begin
  perform public.bergdeutsch_sprawdz(kod);
  update public.bergdeutsch_pokoje p set start = now() + interval '4 seconds', rev = p.rev + 1, updated_at = now() where p.id = pokoj and p.start is null;
  select * into w from public.bergdeutsch_pokoje p where p.id = pokoj;
  if not found then return jsonb_build_object('brak', true); end if;
  return to_jsonb(w) || jsonb_build_object('teraz', clock_timestamp());
end $$;

-- moje pokoje i świeże zaproszenia innych (z ostatniej doby), bez treści odpowiedzi
create or replace function public.bergdeutsch_pokoje_lista(kod text, profil text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bergdeutsch_sprawdz(kod);
  return (select coalesce(jsonb_agg(x.j order by x.u desc), '[]'::jsonb) from (
    select p.updated_at u, jsonb_build_object('id', p.id, 'typ', p.typ, 'autor', p.autor, 'tytul', p.dane ->> 'tytul', 'start', p.start, 'czas', p.updated_at,
      'gracze', (select jsonb_object_agg(g.key, jsonb_build_object('n', g.value -> 'n', 'pkt', g.value -> 'pkt', 'koniec', g.value -> 'koniec')) from jsonb_each(p.gracze) g)) j
    from public.bergdeutsch_pokoje p
    where p.gracze ? profil or p.created_at > now() - interval '1 day'
    order by p.updated_at desc limit 60) x);
end $$;

create or replace function public.bergdeutsch_pokoj_usun(kod text, pokoj text, profil text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bergdeutsch_sprawdz(kod);
  delete from public.bergdeutsch_pokoje p where p.id = pokoj and p.autor = profil;
end $$;

revoke execute on function public.bergdeutsch_pokoj_nowy(text, text, text, text, jsonb), public.bergdeutsch_pokoj_czytaj(text, text, bigint), public.bergdeutsch_pokoj_stan(text, text, text, text, jsonb),
  public.bergdeutsch_pokoj_start(text, text), public.bergdeutsch_pokoje_lista(text, text), public.bergdeutsch_pokoj_usun(text, text, text) from public;
grant execute on function public.bergdeutsch_pokoj_nowy(text, text, text, text, jsonb), public.bergdeutsch_pokoj_czytaj(text, text, bigint), public.bergdeutsch_pokoj_stan(text, text, text, text, jsonb),
  public.bergdeutsch_pokoj_start(text, text), public.bergdeutsch_pokoje_lista(text, text), public.bergdeutsch_pokoj_usun(text, text, text) to anon, authenticated;

-- ZMIEŃ TEN KOD (co najmniej kilka słów). Ta sama linia z nowym tekstem zmienia go później.
insert into public.bergdeutsch_kod (id, hash) values (1, encode(sha256(convert_to('TU WPISZ WSPÓLNY KOD', 'UTF8')), 'hex')) on conflict (id) do update set hash = excluded.hash;
