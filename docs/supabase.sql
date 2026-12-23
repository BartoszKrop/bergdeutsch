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

-- ZMIEŃ TEN KOD (co najmniej kilka słów). Ta sama linia z nowym tekstem zmienia go później.
insert into public.bergdeutsch_kod (id, hash) values (1, encode(sha256(convert_to('TU WPISZ WSPÓLNY KOD', 'UTF8')), 'hex')) on conflict (id) do update set hash = excluded.hash;
