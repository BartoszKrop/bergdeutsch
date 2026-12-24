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

-- ZMIEŃ TEN KOD (co najmniej kilka słów). Ta sama linia z nowym tekstem zmienia go później.
insert into public.bergdeutsch_kod (id, hash) values (1, encode(sha256(convert_to('TU WPISZ WSPÓLNY KOD', 'UTF8')), 'hex')) on conflict (id) do update set hash = excluded.hash;
