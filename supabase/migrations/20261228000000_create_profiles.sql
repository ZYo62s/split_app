-- 第 1 週：使用者資料表 profiles
-- CLAUDE.md 第 5 節：新增資料表時，RLS 和 policy 要寫在同一個 migration 裡。

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  -- 暱稱：註冊後才填，所以可以是 null；填了就要 1～20 個字、前後沒有空白、沒有控制字元
  nickname text
    check (
      nickname is null
      or (
        char_length(nickname) between 1 and 20
        and nickname = btrim(nickname)
        and nickname !~ '[[:cntrl:]]'
      )
    ),
  -- 掛在名字後面的稱號代碼。第 5 週才會用到，到時候由資料庫函式檢查「真的已解鎖」才能設定
  title_code text check (title_code is null or char_length(title_code) <= 50),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is '使用者資料：暱稱、掛著的稱號';

-- ---------- RLS ----------
alter table public.profiles enable row level security;

-- 只能讀自己的資料（第 2 週加入群組後，會再開放「同群組成員看得到彼此暱稱」）
create policy "profiles: 本人可讀"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

-- 只能改自己的資料
create policy "profiles: 本人可改"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 沒有 insert / delete policy：資料列只由下面的 trigger 建立，刪帳號時跟著 auth.users 一起刪

-- 欄位層級權限：前端只能改 nickname，不能自己改 title_code（避免沒解鎖就掛稱號）
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (nickname) on public.profiles to authenticated;

-- ---------- 自動建立 profile ----------
-- 使用者第一次用驗證碼登入時，Supabase 會在 auth.users 新增一筆，這裡跟著建一筆空的 profile
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- 自動更新 updated_at ----------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------- 補資料 ----------
-- 如果在這個 migration 之前就已經有帳號（例如在後台測試寄信建立的），幫他們補上 profile
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;
