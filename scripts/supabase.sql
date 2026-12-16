-- Base des comptes d'Électron Mouvement. À coller une fois dans Supabase ▸ SQL Editor ▸ Run.
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  data text not null check (octet_length(data) <= 1000000),
  updated_at timestamptz not null default now(),
  unique (user_id, title)
);

-- Chacun ne voit et ne modifie que ses propres projets.
alter table public.projects enable row level security;
create policy "mes projets" on public.projects for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.projects from anon;
grant select, insert, update, delete on public.projects to authenticated;

-- « Supprimer mon compte » : efface la personne connectée, et ses projets avec elle.
create function public.delete_me() returns void language sql security definer set search_path = '' as
  $$ delete from auth.users where id = auth.uid() $$;
revoke execute on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
