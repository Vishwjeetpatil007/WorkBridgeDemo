-- ============================================================================
-- WorkBridge Phase 2: Row-Level Security (RLS) Policies
-- Run this SECOND (after 01_schema.sql) in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- Enable RLS on every public table
alter table public.profiles enable row level security;
alter table public.service_categories enable row level security;
alter table public.worker_profiles enable row level security;
alter table public.worker_skills enable row level security;
alter table public.worker_portfolios enable row level security;
alter table public.worker_certificates enable row level security;
alter table public.favorite_workers enable row level security;
alter table public.service_requests enable row level security;
alter table public.reviews enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.complaints enable row level security;
alter table public.notifications enable row level security;
alter table public.admin_audit_logs enable row level security;

-- Helper functions (SECURITY DEFINER) so UPDATE policies can protect
-- privileged columns without triggering RLS self-recursion.
create or replace function public.current_profile_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_profile_suspended()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select suspended from public.profiles where id = auth.uid();
$$;

create or replace function public.current_worker_certificate_status(target_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select certificate_status from public.worker_profiles where id = target_id;
$$;

create or replace function public.current_worker_featured(target_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select featured from public.worker_profiles where id = target_id;
$$;

create or replace function public.worker_can_view_customer(target_customer_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.worker_profiles wp
    where wp.user_id = auth.uid()
      and (
        exists (
          select 1 from public.service_requests sr
          where sr.worker_id = wp.id and sr.customer_id = target_customer_id
        )
        or exists (
          select 1 from public.conversations c
          where c.worker_id = wp.id and c.customer_id = target_customer_id
        )
      )
  );
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
drop policy if exists "Public can view non-suspended worker profiles" on public.profiles;
create policy "Public can view non-suspended worker profiles"
on public.profiles for select
using (role = 'worker' and suspended = false);

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
on public.profiles for select
using (auth.uid() = id);

drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
on public.profiles for select
using (public.is_admin());

drop policy if exists "Workers can view customers from own requests or chats" on public.profiles;
create policy "Workers can view customers from own requests or chats"
on public.profiles for select
using (public.worker_can_view_customer(id));

drop policy if exists "Users can update own safe profile fields" on public.profiles;
create policy "Users can update own safe profile fields"
on public.profiles for update
using (auth.uid() = id)
with check (
  auth.uid() = id
  and role = public.current_profile_role()
  and suspended = public.current_profile_suspended()
);

drop policy if exists "Admins can update any profile" on public.profiles;
create policy "Admins can update any profile"
on public.profiles for update
using (public.is_admin())
with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. SERVICE CATEGORIES
-- ----------------------------------------------------------------------------
drop policy if exists "Anyone can view service categories" on public.service_categories;
create policy "Anyone can view service categories"
on public.service_categories for select
using (true);

drop policy if exists "Admins can manage service categories" on public.service_categories;
create policy "Admins can manage service categories"
on public.service_categories for all
using (public.is_admin())
with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. WORKER PROFILES
-- ----------------------------------------------------------------------------
drop policy if exists "Anyone can view active worker profiles" on public.worker_profiles;
create policy "Anyone can view active worker profiles"
on public.worker_profiles for select
using (
  exists (
    select 1 from public.profiles p
    where p.id = worker_profiles.user_id and p.suspended = false
  )
  or auth.uid() = user_id
  or public.is_admin()
);

drop policy if exists "Workers can insert own worker profile" on public.worker_profiles;
create policy "Workers can insert own worker profile"
on public.worker_profiles for insert
with check (auth.uid() = user_id);

drop policy if exists "Workers can update own editable profile fields" on public.worker_profiles;
create policy "Workers can update own editable profile fields"
on public.worker_profiles for update
using (auth.uid() = user_id)
with check (
  auth.uid() = user_id
  and certificate_status = public.current_worker_certificate_status(worker_profiles.id)
  and featured = public.current_worker_featured(worker_profiles.id)
);

drop policy if exists "Admins can update any worker profile" on public.worker_profiles;
create policy "Admins can update any worker profile"
on public.worker_profiles for update
using (public.is_admin())
with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. WORKER SKILLS & PORTFOLIOS
-- ----------------------------------------------------------------------------
drop policy if exists "Anyone can view worker skills" on public.worker_skills;
create policy "Anyone can view worker skills"
on public.worker_skills for select
using (true);

drop policy if exists "Workers can manage own skills" on public.worker_skills;
create policy "Workers can manage own skills"
on public.worker_skills for all
using (
  exists (
    select 1 from public.worker_profiles wp
    where wp.id = worker_skills.worker_id and wp.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.worker_profiles wp
    where wp.id = worker_skills.worker_id and wp.user_id = auth.uid()
  )
);

drop policy if exists "Anyone can view worker portfolios" on public.worker_portfolios;
create policy "Anyone can view worker portfolios"
on public.worker_portfolios for select
using (true);

drop policy if exists "Workers can manage own portfolios" on public.worker_portfolios;
create policy "Workers can manage own portfolios"
on public.worker_portfolios for all
using (
  exists (
    select 1 from public.worker_profiles wp
    where wp.id = worker_portfolios.worker_id and wp.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.worker_profiles wp
    where wp.id = worker_portfolios.worker_id and wp.user_id = auth.uid()
  )
);

-- ----------------------------------------------------------------------------
-- 5. WORKER CERTIFICATES
-- ----------------------------------------------------------------------------
drop policy if exists "Workers and admins can view certificates" on public.worker_certificates;
create policy "Workers and admins can view certificates"
on public.worker_certificates for select
using (
  public.is_admin()
  or exists (
    select 1 from public.worker_profiles wp
    where wp.id = worker_certificates.worker_id and wp.user_id = auth.uid()
  )
);

drop policy if exists "Workers can submit certificates" on public.worker_certificates;
create policy "Workers can submit certificates"
on public.worker_certificates for insert
with check (
  status = 'Pending'
  and exists (
    select 1 from public.worker_profiles wp
    where wp.id = worker_certificates.worker_id and wp.user_id = auth.uid()
  )
);

drop policy if exists "Admins can review certificates" on public.worker_certificates;
create policy "Admins can review certificates"
on public.worker_certificates for update
using (public.is_admin())
with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. FAVOURITE WORKERS
-- ----------------------------------------------------------------------------
drop policy if exists "Customers manage own favorites" on public.favorite_workers;
create policy "Customers manage own favorites"
on public.favorite_workers for all
using (auth.uid() = customer_id)
with check (auth.uid() = customer_id);

-- ----------------------------------------------------------------------------
-- 7. SERVICE REQUESTS
-- ----------------------------------------------------------------------------
drop policy if exists "Participants and admins can view service requests" on public.service_requests;
create policy "Participants and admins can view service requests"
on public.service_requests for select
using (
  auth.uid() = customer_id
  or public.is_admin()
  or exists (
    select 1 from public.worker_profiles wp
    where wp.id = service_requests.worker_id and wp.user_id = auth.uid()
  )
);

drop policy if exists "Customers can create service requests" on public.service_requests;
create policy "Customers can create service requests"
on public.service_requests for insert
with check (auth.uid() = customer_id and status = 'Pending');

drop policy if exists "Customers can cancel own pending or accepted requests" on public.service_requests;
create policy "Customers can cancel own pending or accepted requests"
on public.service_requests for update
using (auth.uid() = customer_id)
with check (auth.uid() = customer_id and status = 'Cancelled');

drop policy if exists "Assigned workers can update request status" on public.service_requests;
create policy "Assigned workers can update request status"
on public.service_requests for update
using (
  exists (
    select 1 from public.worker_profiles wp
    where wp.id = service_requests.worker_id and wp.user_id = auth.uid()
  )
)
with check (
  status in ('Accepted', 'In Progress', 'Completed', 'Rejected')
  and exists (
    select 1 from public.worker_profiles wp
    where wp.id = service_requests.worker_id and wp.user_id = auth.uid()
  )
);

drop policy if exists "Admins can manage service requests" on public.service_requests;
create policy "Admins can manage service requests"
on public.service_requests for all
using (public.is_admin())
with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. REVIEWS
-- ----------------------------------------------------------------------------
drop policy if exists "Anyone can read reviews" on public.reviews;
create policy "Anyone can read reviews"
on public.reviews for select
using (true);

drop policy if exists "Customers can post reviews for completed requests" on public.reviews;
create policy "Customers can post reviews for completed requests"
on public.reviews for insert
with check (
  auth.uid() = customer_id
  and (
    request_id is null
    or exists (
      select 1 from public.service_requests sr
      where sr.id = reviews.request_id
        and sr.customer_id = auth.uid()
        and sr.worker_id = reviews.worker_id
        and sr.status = 'Completed'
    )
  )
);

-- ----------------------------------------------------------------------------
-- 9. CONVERSATIONS & MESSAGES
-- ----------------------------------------------------------------------------
drop policy if exists "Participants can view conversations" on public.conversations;
create policy "Participants can view conversations"
on public.conversations for select
using (
  auth.uid() = customer_id
  or exists (
    select 1 from public.worker_profiles wp
    where wp.id = conversations.worker_id and wp.user_id = auth.uid()
  )
);

drop policy if exists "Participants can start conversations" on public.conversations;
create policy "Participants can start conversations"
on public.conversations for insert
with check (
  auth.uid() = customer_id
  or exists (
    select 1 from public.worker_profiles wp
    where wp.id = conversations.worker_id and wp.user_id = auth.uid()
  )
);

drop policy if exists "Participants can view messages" on public.messages;
create policy "Participants can view messages"
on public.messages for select
using (
  exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (
        c.customer_id = auth.uid()
        or exists (
          select 1 from public.worker_profiles wp
          where wp.id = c.worker_id and wp.user_id = auth.uid()
        )
      )
  )
);

drop policy if exists "Participants can send messages" on public.messages;
create policy "Participants can send messages"
on public.messages for insert
with check (
  auth.uid() = sender_id
  and exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (
        c.customer_id = auth.uid()
        or exists (
          select 1 from public.worker_profiles wp
          where wp.id = c.worker_id and wp.user_id = auth.uid()
        )
      )
  )
);

drop policy if exists "Participants can mark messages read" on public.messages;
create policy "Participants can mark messages read"
on public.messages for update
using (
  exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (
        c.customer_id = auth.uid()
        or exists (
          select 1 from public.worker_profiles wp
          where wp.id = c.worker_id and wp.user_id = auth.uid()
        )
      )
  )
);

-- ----------------------------------------------------------------------------
-- 10. COMPLAINTS
-- ----------------------------------------------------------------------------
drop policy if exists "Reporters and admins can view complaints" on public.complaints;
create policy "Reporters and admins can view complaints"
on public.complaints for select
using (auth.uid() = reported_by_id or public.is_admin());

drop policy if exists "Authenticated users can submit complaints" on public.complaints;
create policy "Authenticated users can submit complaints"
on public.complaints for insert
with check (auth.uid() = reported_by_id and status = 'Open');

drop policy if exists "Admins can resolve complaints" on public.complaints;
create policy "Admins can resolve complaints"
on public.complaints for update
using (public.is_admin())
with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 11. NOTIFICATIONS
-- ----------------------------------------------------------------------------
drop policy if exists "Users view and mark own notifications" on public.notifications;
create policy "Users view and mark own notifications"
on public.notifications for select
using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users update own notifications" on public.notifications;
create policy "Users update own notifications"
on public.notifications for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Admins can insert notifications" on public.notifications;
create policy "Admins can insert notifications"
on public.notifications for insert
with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 12. ADMIN AUDIT LOGS
-- ----------------------------------------------------------------------------
drop policy if exists "Admins manage audit logs" on public.admin_audit_logs;
create policy "Admins manage audit logs"
on public.admin_audit_logs for all
using (public.is_admin())
with check (public.is_admin());
