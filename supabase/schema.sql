-- Achat-Vente : base partagée (Supabase / PostgreSQL)
-- À coller une seule fois dans Supabase › SQL Editor › New query, puis « Run ».
-- Le script peut être relancé sans risque : il ne recrée que ce qui manque.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- Équipe
-- Seules les adresses listées ici voient les données. Le premier compte connecté devient membre
-- automatiquement (fonction rejoindre_equipe) ; il ajoute ensuite son collègue depuis Réglages › Équipe.
create table if not exists membres (
  email text primary key,
  nom text not null,
  ajoute_le timestamptz not null default now()
);

create or replace function email_courant() returns text
language sql stable as $$ select lower(coalesce(auth.jwt() ->> 'email', '')) $$;

create or replace function est_membre() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from membres where lower(email) = email_courant())
$$;

create or replace function rejoindre_equipe(p_nom text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if email_courant() = '' then return false; end if;
  if exists (select 1 from membres where lower(email) = email_courant()) then return true; end if;
  if exists (select 1 from membres) then return false; end if; -- équipe déjà créée : il faut être invité
  insert into membres (email, nom) values (email_courant(), coalesce(nullif(trim(p_nom), ''), split_part(email_courant(), '@', 1)));
  return true;
end $$;

-- ---------------------------------------------------------------- Modèles suivis
create table if not exists modeles (
  id text primary key,
  nom text not null,
  marque text not null,
  segment text,
  annees text,
  cc int,
  cv int,
  a2 boolean not null default false,
  liquidite int not null default 2 check (liquidite between 1 and 3),
  prix_min int not null,
  prix_max int not null,
  annee_min int not null,
  annee_max int not null,
  recherche text not null,
  risques text[] not null default '{}',
  a_verifier text[] not null default '{}',
  plus_values text[] not null default '{}',
  suivi boolean not null default true,
  cote_relevee int,
  maj_le timestamptz not null default now(),
  maj_par text
);

-- ---------------------------------------------------------------- Base d'annonces (historique du marché)
-- Une annonce n'est jamais effacée quand elle disparaît : elle passe « vendue » ou « retirée », avec la date.
create table if not exists annonces (
  id uuid primary key default gen_random_uuid(),
  modele_id text references modeles (id) on delete set null,
  titre text not null,
  site text,
  url text unique,
  prix int,
  annee int,
  km int,
  ville text,
  statut text not null default 'en_vente' check (statut in ('en_vente', 'vendue', 'retiree')),
  premiere_vue date not null default current_date,
  derniere_verif date not null default current_date,
  fin_le date,
  notes text,
  ajoutee_par text,
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now()
);
create index if not exists annonces_modele on annonces (modele_id, premiere_vue);

-- Chaque prix vu pour une annonce (baisses de prix)
create table if not exists annonces_prix (
  id bigint generated always as identity primary key,
  annonce_id uuid not null references annonces (id) on delete cascade,
  prix int not null,
  releve_le date not null default current_date,
  par text
);
create index if not exists annonces_prix_annonce on annonces_prix (annonce_id);

-- ---------------------------------------------------------------- Nos motos (achats et ventes)
create table if not exists motos (
  id uuid primary key default gen_random_uuid(),
  modele_id text references modeles (id) on delete set null,
  nom text,
  annee int,
  km int,
  statut text not null default 'Repérée' check (statut in ('Repérée', 'Achetée', 'En vente', 'Vendue', 'Abandonnée')),
  prix_achat int,
  frais int,
  prix_vente int,
  date_achat date,
  date_vente date,
  url text,
  annonce_id uuid references annonces (id) on delete set null,
  notes text,
  responsable text,
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now(),
  maj_par text
);

-- ---------------------------------------------------------------- Recherches lancées
create table if not exists recherches (
  id bigint generated always as identity primary key,
  quand timestamptz not null default clock_timestamp(),
  qui text default email_courant(),
  modele_id text references modeles (id) on delete set null,
  texte text not null,
  site text not null,
  url text not null
);

-- ---------------------------------------------------------------- Réglages communs (hypothèses de calcul)
create table if not exists reglages (
  cle text primary key,
  valeur jsonb not null,
  maj_le timestamptz not null default now(),
  maj_par text
);

-- ---------------------------------------------------------------- Fil d'activité (rempli automatiquement)
create table if not exists activite (
  id bigint generated always as identity primary key,
  quand timestamptz not null default clock_timestamp(),
  qui text,
  type text not null,
  texte text not null,
  lien text
);
create index if not exists activite_quand on activite (quand desc);

-- Montant lisible : 5 200 €
create or replace function montant(n int) returns text
language sql immutable as $$ select replace(to_char(n, 'FM999,999,999'), ',', ' ') || ' €' $$;

create or replace function noter_activite() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  t text;
  l text;
  ty text := tg_table_name;
  libelle text;
begin
  if tg_table_name = 'annonces' then
    ty := 'annonce';
    libelle := new.titre || coalesce(' · ' || montant(new.prix), '');
    if tg_op = 'INSERT' then t := 'a enregistré l’annonce ' || libelle;
    elsif new.statut <> old.statut then
      t := 'a marqué ' || case new.statut when 'vendue' then 'vendue' when 'retiree' then 'retirée' else 'en vente' end || ' l’annonce ' || new.titre;
    elsif new.prix is distinct from old.prix then
      t := 'a relevé un nouveau prix pour ' || libelle || coalesce(' (avant ' || montant(old.prix) || ')', '');
    end if;
    l := '/annonces?id=' || new.id;
  elsif tg_table_name = 'motos' then
    ty := 'moto';
    libelle := coalesce(nullif(new.nom, ''), (select nom from modeles where id = new.modele_id), 'une moto');
    if tg_op = 'INSERT' then t := 'a ajouté ' || libelle || ' à nos motos (' || new.statut || ')';
    elsif new.statut <> old.statut then t := 'a passé ' || libelle || ' en « ' || new.statut || ' »';
    end if;
    l := '/motos?id=' || new.id;
  elsif tg_table_name = 'modeles' then
    ty := 'modele';
    if tg_op = 'INSERT' and new.maj_par is not null then t := 'a créé la fiche ' || new.nom;
    elsif tg_op = 'UPDATE' and new.cote_relevee is distinct from old.cote_relevee then
      t := 'a recalé la cote de ' || new.nom || coalesce(' à ' || montant(new.cote_relevee), '');
    end if;
    l := '/modeles/' || new.id;
  elsif tg_table_name = 'recherches' then
    ty := 'recherche';
    t := 'a cherché « ' || new.texte || ' » sur ' || new.site;
    l := new.url;
  end if;
  if t is not null then
    insert into activite (qui, type, texte, lien) values (nullif(email_courant(), ''), ty, t, l);
  end if;
  return new;
end $$;

drop trigger if exists activite_annonces on annonces;
create trigger activite_annonces after insert or update on annonces for each row execute function noter_activite();
drop trigger if exists activite_motos on motos;
create trigger activite_motos after insert or update on motos for each row execute function noter_activite();
drop trigger if exists activite_modeles on modeles;
create trigger activite_modeles after insert or update on modeles for each row execute function noter_activite();
drop trigger if exists activite_recherches on recherches;
create trigger activite_recherches after insert on recherches for each row execute function noter_activite();

-- Historique des prix : chaque nouveau prix d'une annonce est conservé
create or replace function noter_prix() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.prix is not null and (tg_op = 'INSERT' or new.prix is distinct from old.prix) then
    insert into annonces_prix (annonce_id, prix, par) values (new.id, new.prix, nullif(email_courant(), ''));
  end if;
  return new;
end $$;
drop trigger if exists prix_annonces on annonces;
create trigger prix_annonces after insert or update on annonces for each row execute function noter_prix();

-- ---------------------------------------------------------------- Accès : membres de l'équipe uniquement
do $$
declare t text;
begin
  foreach t in array array['membres', 'modeles', 'annonces', 'annonces_prix', 'motos', 'recherches', 'reglages', 'activite'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists equipe on %I', t);
    execute format('create policy equipe on %I for all to authenticated using (est_membre()) with check (est_membre())', t);
  end loop;
end $$;

-- Droits d'accès explicites : nécessaires quand l'option « exposer automatiquement les nouvelles tables » est désactivée dans Supabase.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function rejoindre_equipe(text) to authenticated;
grant execute on function est_membre() to authenticated;
grant execute on function montant(int) to authenticated;

-- ---------------------------------------------------------------- Temps réel (les changements de l'un s'affichent chez l'autre)
do $$
declare t text;
begin
  foreach t in array array['modeles', 'annonces', 'motos', 'activite', 'membres', 'reglages'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = t) then
      execute format('alter publication supabase_realtime add table %I', t);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------- Mises à jour de l'application (Windows)
-- Dossier public « versions » : l'installeur et le fichier latest.yml y sont déposés à chaque version.
insert into storage.buckets (id, name, public) values ('versions', 'versions', true) on conflict (id) do nothing;
