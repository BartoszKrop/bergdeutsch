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
