-- Droits resserrés (audit de déc. 2026, n° 55). L'app marche pareil avant et après.
-- À lancer UNE fois : dashboard Supabase > SQL Editor > coller ce fichier > Run.
-- Ne touche à aucune donnée d'élève (seulement aux droits). Peut être relancé sans danger.

begin;

-- 1. Table user_data : chaque élève n'accède déjà qu'à SA ligne (règle « own_data », inchangée).
--    On retire les droits dont l'app ne se sert pas (l'effacement du compte passe par le serveur).
revoke all on public.user_data from anon, authenticated;
grant select, insert, update on public.user_data to authenticated;
--    Lecture gardée pour les visiteurs : la tâche GitHub « Réveil Supabase » en a besoin.
--    La règle « own_data » ne leur renvoie aucune ligne.
grant select on public.user_data to anon;

-- 2. Fonction interne rls_auto_enable : plus appelable de l'extérieur.
--    Elle continue de protéger automatiquement chaque nouvelle table.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke all on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;

commit;
