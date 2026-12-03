-- ============================================================================
-- WorkBridge Phase 2: PostgreSQL Schema, Indexes, Functions & Triggers
-- Run this FIRST in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Utility trigger function to maintain updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Profiles (1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'worker', 'admin')),
  name text not null,
  email text not null,
  phone text default '',
  state text not null default 'Maharashtra',
  district text default '',
  city text default '',
  village text default '',
  address text default '',
  avatar_url text default '',
  suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Helper used by RLS policies to check Admin role without recursive RLS lookups
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and suspended = false
  );
$$;

-- 3. Service Categories
create table if not exists public.service_categories (
  id text primary key,
  name text unique not null,
  icon text not null,
  description text not null default '',
  starting_rate_inr integer not null default 300 check (starting_rate_inr >= 0),
  image_url text default '',
  created_at timestamptz not null default now()
);

-- 4. Worker Profiles
create table if not exists public.worker_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references public.profiles(id) on delete cascade,
  category_id text references public.service_categories(id) on delete set null,
  profession text not null,
  experience_years integer not null default 0 check (experience_years >= 0),
  visit_charge_inr integer not null default 300 check (visit_charge_inr >= 0),
  hourly_rate_inr integer not null default 200 check (hourly_rate_inr >= 0),
  availability text not null default 'Available' check (availability in ('Available', 'Busy', 'On Leave')),
  bio text not null default '',
  working_hours text not null default '8:00 AM – 7:00 PM',
  languages text[] not null default array['Marathi', 'Hindi'],
  rating_avg numeric(2,1) not null default 5.0 check (rating_avg >= 0 and rating_avg <= 5),
  review_count integer not null default 0 check (review_count >= 0),
  completed_jobs integer not null default 0 check (completed_jobs >= 0),
  certificate_status text not null default 'Not Submitted' check (certificate_status in ('Not Submitted', 'Pending', 'Verified', 'Rejected')),
  certificate_title text not null default '',
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_worker_profiles_updated_at on public.worker_profiles;
create trigger trg_worker_profiles_updated_at
before update on public.worker_profiles
for each row execute function public.set_updated_at();

create index if not exists idx_worker_profiles_profession on public.worker_profiles(profession);
create index if not exists idx_worker_profiles_availability on public.worker_profiles(availability);
create index if not exists idx_worker_profiles_cert_status on public.worker_profiles(certificate_status);
create index if not exists idx_profiles_location on public.profiles(state, district, city, village);

-- 5. Worker Skills
create table if not exists public.worker_skills (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.worker_profiles(id) on delete cascade,
  skill_name text not null,
  created_at timestamptz not null default now(),
  unique (worker_id, skill_name)
);

-- 6. Worker Portfolios
create table if not exists public.worker_portfolios (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.worker_profiles(id) on delete cascade,
  title text not null,
  caption text not null default '',
  image_url text not null,
  created_at timestamptz not null default now()
);

-- 7. Worker Certificates & Verification
create table if not exists public.worker_certificates (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.worker_profiles(id) on delete cascade,
  title text not null,
  issuer text not null,
  registration_no text not null,
  file_url text not null default '',
  status text not null default 'Pending' check (status in ('Pending', 'Verified', 'Rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewer_note text not null default '',
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- Sync certificate status onto worker_profiles automatically
create or replace function public.sync_worker_certificate_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.worker_profiles
  set certificate_status = new.status,
      certificate_title = new.title
  where id = new.worker_id;
  return new;
end;
$$;

drop trigger if exists trg_sync_worker_certificate on public.worker_certificates;
create trigger trg_sync_worker_certificate
after insert or update of status, title on public.worker_certificates
for each row execute function public.sync_worker_certificate_status();

-- 8. Favourite Workers
create table if not exists public.favorite_workers (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  worker_id uuid not null references public.worker_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (customer_id, worker_id)
);

-- 9. Service Requests
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  worker_id uuid not null references public.worker_profiles(id) on delete cascade,
  category text not null,
  description text not null,
  preferred_date date not null,
  preferred_time text not null,
  location text not null,
  address text not null,
  notes text not null default '',
  estimated_amount_inr integer not null default 350 check (estimated_amount_inr >= 0),
  status text not null default 'Pending' check (status in ('Pending', 'Accepted', 'In Progress', 'Completed', 'Rejected', 'Cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_service_requests_updated_at on public.service_requests;
create trigger trg_service_requests_updated_at
before update on public.service_requests
for each row execute function public.set_updated_at();

create index if not exists idx_service_requests_customer on public.service_requests(customer_id);
create index if not exists idx_service_requests_worker on public.service_requests(worker_id);
create index if not exists idx_service_requests_status on public.service_requests(status);

-- Increment worker completed_jobs when a request transitions to Completed
create or replace function public.increment_completed_jobs()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'Completed' and old.status is distinct from 'Completed' then
    update public.worker_profiles
    set completed_jobs = completed_jobs + 1
    where id = new.worker_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_increment_completed_jobs on public.service_requests;
create trigger trg_increment_completed_jobs
after update of status on public.service_requests
for each row execute function public.increment_completed_jobs();

-- 10. Ratings & Reviews
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.worker_profiles(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  request_id uuid unique references public.service_requests(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_worker on public.reviews(worker_id);

-- Recalculate worker rating_avg and review_count on review changes
create or replace function public.sync_worker_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_worker_id uuid;
begin
  target_worker_id := coalesce(new.worker_id, old.worker_id);

  update public.worker_profiles wp
  set review_count = coalesce(stats.cnt, 0),
      rating_avg = coalesce(stats.avg_rating, 5.0)
  from (
    select
      count(*)::integer as cnt,
      round(avg(rating)::numeric, 1) as avg_rating
    from public.reviews
    where worker_id = target_worker_id
  ) stats
  where wp.id = target_worker_id;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_sync_worker_rating on public.reviews;
create trigger trg_sync_worker_rating
after insert or update or delete on public.reviews
for each row execute function public.sync_worker_rating();

-- 11. Conversations & Messages
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  worker_id uuid not null references public.worker_profiles(id) on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (customer_id, worker_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  sender_role text not null check (sender_role in ('customer', 'worker', 'admin')),
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_conversation on public.messages(conversation_id, created_at);

create or replace function public.touch_conversation_timestamp()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversations
  set last_message_at = new.created_at
  where id = new.conversation_id;
  return new;
end;
$$;

drop trigger if exists trg_touch_conversation on public.messages;
create trigger trg_touch_conversation
after insert on public.messages
for each row execute function public.touch_conversation_timestamp();

-- 12. Complaints
create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  reported_by_id uuid not null references public.profiles(id) on delete cascade,
  against_user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  description text not null,
  severity text not null default 'Low' check (severity in ('Low', 'Medium', 'High')),
  status text not null default 'Open' check (status in ('Open', 'Under Review', 'Resolved')),
  resolution_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_complaints_updated_at on public.complaints;
create trigger trg_complaints_updated_at
before update on public.complaints
for each row execute function public.set_updated_at();

-- 13. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_role text not null check (target_role in ('customer', 'worker', 'admin')),
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications(user_id, is_read);

-- 14. Admin Audit Logs
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  target_type text not null,
  target_id text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

-- 15. Auto-create profile (and worker_profile when role = 'worker') on Supabase Auth signup
-- Note: Public signups can NEVER assign 'admin'; any 'admin' value is coerced to 'customer'.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  safe_role text;
  user_name text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'customer');
  safe_role := case when requested_role = 'worker' then 'worker' else 'customer' end;
  user_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1));

  insert into public.profiles (
    id, role, name, email, phone, state, district, city, village, address
  ) values (
    new.id,
    safe_role,
    user_name,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'state', ''), 'Maharashtra'),
    coalesce(new.raw_user_meta_data ->> 'district', ''),
    coalesce(new.raw_user_meta_data ->> 'city', ''),
    coalesce(new.raw_user_meta_data ->> 'village', ''),
    coalesce(new.raw_user_meta_data ->> 'address', '')
  )
  on conflict (id) do nothing;

  if safe_role = 'worker' then
    insert into public.worker_profiles (
      user_id, profession, bio
    ) values (
      new.id,
      coalesce(nullif(new.raw_user_meta_data ->> 'profession', ''), 'Electrician'),
      coalesce(new.raw_user_meta_data ->> 'bio', '')
    )
    on conflict (user_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 16. Enable Supabase Realtime for messaging, requests, and notifications
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'service_requests'
  ) then
    alter publication supabase_realtime add table public.service_requests;
  end if;
end;
$$;
