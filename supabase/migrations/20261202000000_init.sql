-- Bizim Takvim: ilk şema
-- İki kişilik ortak alan. İlk iki kayıt olan kullanıcı "üye" olur, gerisi hiçbir şey göremez.

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- ---------- üyeler ----------
create table public.members (
  user_id uuid primary key references auth.users on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where user_id = auth.uid());
$$;

create or replace function public.today_tr() returns date
language sql stable as $$
  select (now() at time zone 'Europe/Istanbul')::date;
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.members) < 2 then
    insert into public.members (user_id, name)
    values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1)));
  end if;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- görevler ----------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  day date not null,
  title text not null check (length(title) between 1 and 200),
  done boolean not null default false,
  assignee uuid references public.members (user_id) on delete set null, -- null = ikimiz
  remind_at timestamptz,
  notified boolean not null default false,
  notify_partner boolean not null default false,
  created_by uuid not null default auth.uid() references public.members (user_id) on delete cascade,
  created_at timestamptz not null default now()
);
create index tasks_day on public.tasks (day);
create index tasks_due on public.tasks (remind_at) where not notified and remind_at is not null;

-- hatırlatma saati değişirse yeniden gönderilsin
create or replace function public.reset_notified() returns trigger
language plpgsql as $$
begin
  if new.remind_at is distinct from old.remind_at then
    new.notified := false;
  end if;
  return new;
end $$;
create trigger tasks_reset_notified before update on public.tasks
  for each row execute function public.reset_notified();

-- ---------- günlük ----------
create table public.journal_entries (
  day date not null,
  author uuid not null default auth.uid() references public.members (user_id) on delete cascade,
  body text not null default '' check (length(body) <= 20000),
  updated_at timestamptz not null default now(),
  primary key (day, author)
);

-- kim hangi gün yazdı (içerik değil, sadece varlık): mühürde "Nisa bugün yazdı" demek için
create or replace function public.journal_written()
returns table (day date, author uuid)
language sql stable security definer set search_path = public as $$
  select j.day, j.author from public.journal_entries j
  where public.is_member() and length(trim(j.body)) > 0;
$$;

-- ---------- mesajlar ----------
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null default auth.uid() references public.members (user_id) on delete cascade,
  body text not null check (length(body) between 1 and 500),
  kind text not null default 'text' check (kind in ('text', 'poke')),
  created_at timestamptz not null default now()
);
create index messages_created on public.messages (created_at desc);

-- ---------- ay: not, hedefler, alışkanlıklar ----------
create table public.month_notes (
  month date primary key,
  body text not null default '' check (length(body) <= 2000),
  updated_at timestamptz not null default now()
);

create table public.monthly_goals (
  id uuid primary key default gen_random_uuid(),
  month date not null,
  title text not null check (length(title) between 1 and 120),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index monthly_goals_month on public.monthly_goals (month);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  month date not null,
  name text not null check (length(name) between 1 and 40),
  created_at timestamptz not null default now()
);
create index habits_month on public.habits (month);

create table public.habit_checks (
  habit_id uuid not null references public.habits on delete cascade,
  day date not null,
  user_id uuid not null default auth.uid() references public.members (user_id) on delete cascade,
  primary key (habit_id, day, user_id)
);

-- ---------- push abonelikleri ----------
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.members (user_id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

-- ---------- RLS ----------
alter table public.members enable row level security;
alter table public.tasks enable row level security;
alter table public.journal_entries enable row level security;
alter table public.messages enable row level security;
alter table public.month_notes enable row level security;
alter table public.monthly_goals enable row level security;
alter table public.habits enable row level security;
alter table public.habit_checks enable row level security;
alter table public.push_subscriptions enable row level security;

create policy members_read on public.members for select using (public.is_member());

create policy tasks_all on public.tasks for all
  using (public.is_member()) with check (public.is_member());

-- kendi sayfan her zaman; partnerin sayfası gün bitince (İstanbul saatiyle 00:00) açılır
create policy journal_read on public.journal_entries for select
  using (public.is_member() and (author = auth.uid() or day < public.today_tr()));
create policy journal_insert on public.journal_entries for insert
  with check (public.is_member() and author = auth.uid() and day <= public.today_tr());
create policy journal_update on public.journal_entries for update
  using (author = auth.uid()) with check (author = auth.uid() and day <= public.today_tr());
create policy journal_delete on public.journal_entries for delete using (author = auth.uid());

create policy messages_read on public.messages for select using (public.is_member());
create policy messages_insert on public.messages for insert
  with check (public.is_member() and from_user = auth.uid());

create policy month_notes_all on public.month_notes for all
  using (public.is_member()) with check (public.is_member());
create policy monthly_goals_all on public.monthly_goals for all
  using (public.is_member()) with check (public.is_member());
create policy habits_all on public.habits for all
  using (public.is_member()) with check (public.is_member());
create policy habit_checks_read on public.habit_checks for select using (public.is_member());
create policy habit_checks_write on public.habit_checks for insert
  with check (public.is_member() and user_id = auth.uid());
create policy habit_checks_delete on public.habit_checks for delete using (user_id = auth.uid());

create policy push_own on public.push_subscriptions for all
  using (user_id = auth.uid()) with check (public.is_member() and user_id = auth.uid());

-- ---------- canlı senkron ----------
alter publication supabase_realtime add table
  public.tasks, public.journal_entries, public.messages, public.month_notes,
  public.monthly_goals, public.habits, public.habit_checks;

-- ---------- bildirimler ----------
-- Edge function adresi ve gizli anahtar Vault'ta durur (repo public, burada değer yok):
--   select vault.create_secret('<https://REF.supabase.co/functions/v1/notify>', 'notify_url');
--   select vault.create_secret('<rastgele uzun anahtar>', 'notify_secret');
create or replace function public.call_notify(payload jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare
  fn_url text;
  fn_secret text;
begin
  select decrypted_secret into fn_url from vault.decrypted_secrets where name = 'notify_url';
  select decrypted_secret into fn_secret from vault.decrypted_secrets where name = 'notify_secret';
  if fn_url is null or fn_secret is null then
    return;
  end if;
  perform net.http_post(
    url := fn_url,
    body := payload,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-notify-secret', fn_secret)
  );
end $$;
revoke execute on function public.call_notify(jsonb) from public, anon, authenticated;

create or replace function public.on_message_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.call_notify(jsonb_build_object('type', 'message', 'id', new.id));
  return new;
end $$;
create trigger messages_notify after insert on public.messages
  for each row execute function public.on_message_insert();

create or replace function public.on_task_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.notify_partner then
    perform public.call_notify(jsonb_build_object('type', 'task', 'id', new.id));
  end if;
  return new;
end $$;
create trigger tasks_notify after insert on public.tasks
  for each row execute function public.on_task_insert();

-- her dakika: vakti gelen hatırlatma varsa fonksiyonu dürt
select cron.schedule(
  'due-reminders',
  '* * * * *',
  $$ select public.call_notify('{"type":"due"}'::jsonb)
     where exists (select 1 from public.tasks where not notified and remind_at <= now()) $$
);
