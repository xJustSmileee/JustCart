-- JustCart: Speicher für geteilte Kassenbon-Preise. Einmal im SQL-Editor von Supabase ausführen (mehrmals schadet nicht).
-- Gespeichert werden nur Laden, Tag, Artikel, Menge und Preis. Kein Foto, kein Name, kein Konto, keine Gerätekennung.
create table if not exists public.geteilte_bons (
  id bigint generated always as identity primary key,
  laden text not null, tag date not null,
  pruef text not null unique,                    -- derselbe Bon zählt nur einmal
  seit date not null default current_date
);
create table if not exists public.geteilte_preise (
  bon bigint not null references public.geteilte_bons(id) on delete cascade,
  name text not null, menge integer not null default 0, einheit text not null default '', cent integer not null, ware text not null default ''
);
create index if not exists geteilte_preise_bon on public.geteilte_preise (bon);
create index if not exists geteilte_bons_seit on public.geteilte_bons (seit);

-- Niemand kommt direkt an die Tabellen, nur über die zwei Funktionen unten
alter table public.geteilte_bons enable row level security;
alter table public.geteilte_preise enable row level security;
revoke all on public.geteilte_bons, public.geteilte_preise from anon, authenticated;

-- Einen Bon teilen: {"k": Laden, "d": "2026-12-30", "l": [[Name, Menge, Einheit, Cent, Ware], ...]}
create or replace function public.bon_teilen(p jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare z jsonb; tag date; nr bigint; summe text;
begin
  if p is null or pg_catalog.length(p::text) > 20000 or pg_catalog.jsonb_typeof(p) <> 'object' or pg_catalog.jsonb_typeof(p->'l') is distinct from 'array' then return 'ungueltig'; end if;
  if coalesce(p->>'k', '') not in ('lidl', 'penny', 'nord', 'netto', 'kauf', 'edeka', 'rewe', 'markt') then return 'ungueltig'; end if;
  if coalesce(p->>'d', '') !~ '^\d{4}-\d{2}-\d{2}$' then return 'ungueltig'; end if;
  begin tag := (p->>'d')::date; exception when others then return 'ungueltig'; end;
  if tag < current_date - 60 or tag > current_date + 1 then return 'datum'; end if;
  if pg_catalog.jsonb_array_length(p->'l') not between 1 and 100 then return 'ungueltig'; end if;
  for z in select value from pg_catalog.jsonb_array_elements(p->'l') loop
    if pg_catalog.jsonb_typeof(z) <> 'array' then return 'ungueltig'; end if;
    if pg_catalog.jsonb_array_length(z) <> 5 then return 'ungueltig'; end if;
    if pg_catalog.jsonb_typeof(z->0) <> 'string' or pg_catalog.length(z->>0) not between 3 and 60
      or z->>0 ~* '[<>@]|https?:|www\.|\d{7}' or z->>0 !~* '[a-zäöüß]{3}' then return 'ungueltig'; end if;
    if z->>1 !~ '^\d{1,5}$' or coalesce(z->>2, '-') not in ('', 'g', 'ml', 'st') or z->>3 !~ '^\d{1,5}$' or coalesce(z->>4, '-') !~ '^[a-z0-9]{0,30}$' then return 'ungueltig'; end if;
    if (z->>1) is null or (z->>3) is null or (z->>3)::integer not between 5 and 15000 then return 'ungueltig'; end if;
  end loop;
  -- Schutz vor Überflutung
  if (select count(*) from public.geteilte_bons where seit = current_date) >= 500 then return 'voll'; end if;
  select pg_catalog.md5((p->>'k') || '|' || tag::text || '|' || pg_catalog.string_agg(pg_catalog.lower(value->>0) || ':' || (value->>3), '|' order by pg_catalog.lower(value->>0), value->>3)) into summe from pg_catalog.jsonb_array_elements(p->'l');
  insert into public.geteilte_bons (laden, tag, pruef) values (p->>'k', tag, summe) on conflict (pruef) do nothing returning id into nr;
  if nr is null then return 'doppelt'; end if;
  insert into public.geteilte_preise (bon, name, menge, einheit, cent, ware)
    select nr, pg_catalog.btrim(value->>0), (value->>1)::integer, value->>2, (value->>3)::integer, value->>4 from pg_catalog.jsonb_array_elements(p->'l');
  delete from public.geteilte_bons where geteilte_bons.tag < current_date - 400;
  return 'ok';
end $$;

-- Alle geteilten Preise: je Laden, Artikel und Größe der neueste. Weicht er stark vom üblichen ab (ab 3 Meldungen), zählt er nicht.
create or replace function public.bons_lesen() returns jsonb
language sql stable security definer set search_path = '' as $$
  with a as (
    select b.laden, b.tag, b.id, x.name, x.menge, x.einheit, x.cent, x.ware, pg_catalog.lower(x.name) as schluessel
    from public.geteilte_preise x join public.geteilte_bons b on b.id = x.bon where b.tag > current_date - 365
  ), m as (
    select laden, schluessel, menge, count(*) as n, pg_catalog.percentile_cont(0.5) within group (order by cent) as mitte from a group by laden, schluessel, menge
  ), n as (
    select distinct on (a.laden, a.schluessel, a.menge) a.* from a join m using (laden, schluessel, menge)
    where m.n < 3 or a.cent between m.mitte / 2 and m.mitte * 2 order by a.laden, a.schluessel, a.menge, a.tag desc, a.id desc
  )
  select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_array(laden, name, '', menge, einheit, cent, tag, ware)), '[]'::jsonb) from (select * from n order by tag desc, id desc limit 5000) as l
$$;

revoke all on function public.bon_teilen(jsonb), public.bons_lesen() from public;
grant execute on function public.bon_teilen(jsonb), public.bons_lesen() to anon, authenticated;
select 'JustCart-Speicher ist fertig' as ergebnis;
