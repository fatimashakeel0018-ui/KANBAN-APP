-- Run in the Supabase SQL Editor to enable per-user board persistence.
create table if not exists public.user_boards (
  user_id uuid primary key references auth.users (id) on delete cascade,
  board jsonb not null,
  updated_at timestamptz not null default now(),
  constraint user_boards_board_object check (jsonb_typeof(board) = 'object')
);

alter table public.user_boards enable row level security;

grant select, insert, update on public.user_boards to authenticated;

drop policy if exists "user_boards_select_own" on public.user_boards;
create policy "user_boards_select_own"
  on public.user_boards
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "user_boards_insert_own" on public.user_boards;
create policy "user_boards_insert_own"
  on public.user_boards
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "user_boards_update_own" on public.user_boards;
create policy "user_boards_update_own"
  on public.user_boards
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
