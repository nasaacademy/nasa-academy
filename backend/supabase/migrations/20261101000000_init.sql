-- NASA Academy — initial schema
-- Every table is locked behind row level security. Only signed-in users whose
-- email is listed in public.staff can read or write anything.

create extension if not exists citext;

-- ─── Access ────────────────────────────────────────────────────────────────
create type public.staff_role as enum ('owner', 'admin');

create table public.staff (
  email      citext primary key,
  role       public.staff_role not null default 'admin',
  created_at timestamptz not null default now()
);

create or replace function public.is_staff()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.staff where email = (auth.jwt() ->> 'email'));
$$;

create or replace function public.is_owner()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.staff
    where email = (auth.jwt() ->> 'email') and role = 'owner'
  );
$$;

-- ─── Core tables ───────────────────────────────────────────────────────────
create table public.mentors (
  id            uuid primary key default gen_random_uuid(),
  first_name    text not null,
  last_name     text not null default '',
  subjects      text not null default '',
  phone         text not null default '',
  -- Monthly income = fixed_salary + share_percent% of collected revenue of their groups
  share_percent numeric(5,2) not null default 0 check (share_percent between 0 and 100),
  fixed_salary  bigint not null default 0 check (fixed_salary >= 0),
  notes         text not null default '',
  created_at    timestamptz not null default now()
);

create table public.groups (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique,
  mentor_id     uuid references public.mentors (id) on delete set null,
  days          text[] not null default '{}',  -- Du, Se, Cho, Pa, Ju, Sha, Ya
  start_time    text not null default '',      -- "15:00"
  monthly_price bigint not null default 0 check (monthly_price >= 0),
  created_at    timestamptz not null default now()
);

create type public.payment_status as enum ('paid', 'unpaid');

-- One row per enrollment: a student taking two groups has two rows.
create table public.students (
  id              uuid primary key default gen_random_uuid(),
  first_name      text not null,
  last_name       text not null default '',
  phone           text not null default '',
  group_id        uuid references public.groups (id) on delete set null,
  monthly_payment bigint not null default 0 check (monthly_payment >= 0),
  payment_status  public.payment_status not null default 'unpaid',
  notes           text not null default '',
  created_at      timestamptz not null default now()
);

create index students_group_id_idx on public.students (group_id);
create index groups_mentor_id_idx on public.groups (mentor_id);

create table public.expenses (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  category   text not null default 'Other',
  amount     bigint not null check (amount >= 0),
  spent_on   date not null default current_date,
  notes      text not null default '',
  created_at timestamptz not null default now()
);

create index expenses_spent_on_idx on public.expenses (spent_on);

-- ─── Row level security ────────────────────────────────────────────────────
alter table public.staff    enable row level security;
alter table public.mentors  enable row level security;
alter table public.groups   enable row level security;
alter table public.students enable row level security;
alter table public.expenses enable row level security;

create policy "staff read staff"    on public.staff for select to authenticated using (public.is_staff());
create policy "owners manage staff" on public.staff for all    to authenticated using (public.is_owner()) with check (public.is_owner());

create policy "staff all mentors"  on public.mentors  for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff all groups"   on public.groups   for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff all students" on public.students for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff all expenses" on public.expenses for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- ─── Functions ─────────────────────────────────────────────────────────────
-- Start of a new billing month: mark every student unpaid.
create or replace function public.reset_payments()
returns integer
language plpgsql security invoker set search_path = public
as $$
declare
  affected integer;
begin
  if not public.is_staff() then
    raise exception 'not allowed';
  end if;
  update public.students set payment_status = 'unpaid' where payment_status = 'paid';
  get diagnostics affected = row_count;
  return affected;
end;
$$;

revoke execute on function public.reset_payments() from anon;
