-- Limite d'utilisation de l'IA par élève et par jour (utilisée par l'Edge Function groq-proxy).
-- À lancer UNE fois : dashboard Supabase > SQL Editor > coller ce fichier > Run.
-- Ne touche pas aux données des élèves (table user_data). Peut être relancé sans danger.

create table if not exists public.ia_usage (
  eleve  uuid not null references auth.users(id) on delete cascade,  -- compte supprimé = compteur supprimé
  jour   date not null,
  jetons integer not null default 0,
  primary key (eleve, jour)
);

-- Aucun accès depuis l'app : RLS activée sans aucune règle, seul le serveur (service_role) y touche.
alter table public.ia_usage enable row level security;
revoke all on public.ia_usage from anon, authenticated;

-- Ajoute p_cout au compteur du jour (heure de Paris). Renvoie false, sans rien ajouter, si la limite serait dépassée.
create or replace function public.ia_compter(p_eleve uuid, p_cout integer, p_max integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  aujourdhui date := (now() at time zone 'Europe/Paris')::date;
begin
  delete from public.ia_usage where eleve = p_eleve and jour < aujourdhui - 7;
  insert into public.ia_usage (eleve, jour) values (p_eleve, aujourdhui) on conflict do nothing;
  update public.ia_usage set jetons = jetons + greatest(p_cout, 0)
    where eleve = p_eleve and jour = aujourdhui and jetons + greatest(p_cout, 0) <= p_max;
  return found;
end;
$$;

revoke all on function public.ia_compter(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.ia_compter(uuid, integer, integer) to service_role;
