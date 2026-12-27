-- ============================================================================
-- VIETDISA SPACE — MVP CORE SCHEMA MIGRATION
-- Strictly SIX business tables:
--   1. profiles
--   2. courses
--   3. lessons
--   4. orders
--   5. enrollments
--   6. submissions
-- System tables auth.users, storage.buckets, storage.objects are managed by Supabase.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper: updated_at trigger
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- Sequence for PayOS numeric orderCode (must be positive integer < 2^53)
create sequence if not exists public.payos_order_code_seq start 100001 increment 1;

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  avatar_url text,
  role text not null default 'student' check (role in ('student', 'instructor', 'admin')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Helper role check functions (security definer avoids RLS recursion)
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false);
$$;

-- Auto-create profile on signup; ALWAYS forces role = 'student' (never trusts client metadata)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. COURSES
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  category text not null check (category in ('giong-noi', 'tra-viet', 'thu-phap', 'thu-cong', 'khai-van')),
  cover_image_url text,
  instructor_id uuid not null references public.profiles (id) on delete restrict,
  price_vnd integer not null check (price_vnd >= 0),
  compare_at_price_vnd integer check (compare_at_price_vnd is null or compare_at_price_vnd >= price_vnd),
  access_days integer not null default 365 check (access_days > 0),
  is_featured boolean not null default false,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_courses_category on public.courses (category);
create index if not exists idx_courses_published on public.courses (is_published, is_featured);

create trigger trg_courses_updated_at
  before update on public.courses
  for each row execute function public.handle_updated_at();

-- 3. LESSONS
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  section_title text not null,
  title text not null,
  lesson_type text not null default 'video' check (lesson_type in ('video', 'reading', 'practice', 'audio')),
  content_md text not null default '',
  video_provider text check (video_provider is null or video_provider in ('bunny', 'mux', 'cloudflare', 'vimeo', 'youtube', 'none')),
  video_asset_id text,
  video_url text,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  resources jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  is_preview boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_lessons_course_order on public.lessons (course_id, sort_order);

create trigger trg_lessons_updated_at
  before update on public.lessons
  for each row execute function public.handle_updated_at();

-- 4. ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code bigint not null unique,
  user_id uuid not null references public.profiles (id) on delete restrict,
  course_id uuid not null references public.courses (id) on delete restrict,
  amount_vnd integer not null check (amount_vnd >= 0),
  currency text not null default 'VND' check (currency = 'VND'),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled', 'expired', 'failed', 'refunded')),
  provider text not null default 'payos' check (provider in ('payos')),
  payment_link_id text,
  checkout_url text,
  qr_code text,
  provider_reference text,
  expires_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_orders_user on public.orders (user_id, created_at desc);
create index if not exists idx_orders_status on public.orders (status);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.handle_updated_at();

-- 5. ENROLLMENTS
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  order_id uuid references public.orders (id) on delete set null,
  status text not null default 'active' check (status in ('active', 'expired', 'revoked')),
  enrolled_at timestamptz not null default timezone('utc', now()),
  access_until timestamptz not null,
  completed_lesson_ids uuid[] not null default '{}'::uuid[],
  last_lesson_id uuid references public.lessons (id) on delete set null,
  completed_at timestamptz,
  unique (user_id, course_id)
);

create index if not exists idx_enrollments_user on public.enrollments (user_id);
create index if not exists idx_enrollments_course on public.enrollments (course_id);

-- 6. SUBMISSIONS
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  lesson_id uuid references public.lessons (id) on delete set null,
  storage_path text not null,
  original_filename text not null,
  content_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 52428800),
  student_note text not null default '',
  status text not null default 'submitted' check (status in ('submitted', 'reviewing', 'needs_revision', 'accepted')),
  score numeric(4,2) check (score is null or (score >= 1 and score <= 5)),
  feedback text,
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_submissions_user on public.submissions (user_id, created_at desc);
create index if not exists idx_submissions_course_status on public.submissions (course_id, status);

-- ============================================================================
-- HELPER ACCESS FUNCTIONS
-- ============================================================================

create or replace function public.has_active_enrollment(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.enrollments e
    where e.user_id = auth.uid()
      and e.course_id = p_course_id
      and e.status = 'active'
      and e.access_until > timezone('utc', now())
  );
$$;

create or replace function public.is_course_instructor(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.courses c
    where c.id = p_course_id
      and c.instructor_id = auth.uid()
  );
$$;

-- ============================================================================
-- RPC FUNCTIONS
-- ============================================================================

-- Generate monotonic numeric order code for PayOS (service_role only)
create or replace function public.next_payos_order_code()
returns bigint
language plpgsql
security definer
set search_path = public
as $$
begin
  return nextval('public.payos_order_code_seq');
end;
$$;

revoke all on function public.next_payos_order_code() from public, anon, authenticated;
grant execute on function public.next_payos_order_code() to service_role;

-- Atomic & Idempotent settlement called ONLY by verified payos-webhook Edge Function
create or replace function public.mark_order_paid_and_enroll(
  p_order_code bigint,
  p_amount_vnd integer,
  p_payment_link_id text default null,
  p_provider_reference text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_course public.courses%rowtype;
  v_enrollment public.enrollments%rowtype;
  v_access_until timestamptz;
begin
  select * into v_order
  from public.orders
  where order_code = p_order_code
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'order_not_found');
  end if;

  if v_order.amount_vnd <> p_amount_vnd then
    return jsonb_build_object('ok', false, 'reason', 'amount_mismatch', 'expected', v_order.amount_vnd, 'received', p_amount_vnd);
  end if;

  if p_payment_link_id is not null and v_order.payment_link_id is not null and v_order.payment_link_id <> p_payment_link_id then
    return jsonb_build_object('ok', false, 'reason', 'payment_link_mismatch');
  end if;

  -- Idempotency: if already paid, do not extend enrollment again
  if v_order.status = 'paid' then
    return jsonb_build_object('ok', true, 'idempotent', true, 'order_id', v_order.id);
  end if;

  select * into v_course
  from public.courses
  where id = v_order.course_id;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'course_not_found');
  end if;

  update public.orders
  set status = 'paid',
      paid_at = timezone('utc', now()),
      provider_reference = coalesce(p_provider_reference, provider_reference),
      payment_link_id = coalesce(p_payment_link_id, payment_link_id),
      updated_at = timezone('utc', now())
  where id = v_order.id;

  v_access_until := timezone('utc', now()) + make_interval(days => v_course.access_days);

  insert into public.enrollments (user_id, course_id, order_id, status, enrolled_at, access_until)
  values (v_order.user_id, v_order.course_id, v_order.id, 'active', timezone('utc', now()), v_access_until)
  on conflict (user_id, course_id) do update
    set order_id = case
          when public.enrollments.order_id = excluded.order_id then public.enrollments.order_id
          else excluded.order_id
        end,
        status = 'active',
        access_until = case
          when public.enrollments.order_id = excluded.order_id then public.enrollments.access_until
          when public.enrollments.access_until > timezone('utc', now()) then public.enrollments.access_until + make_interval(days => v_course.access_days)
          else excluded.access_until
        end
  returning * into v_enrollment;

  return jsonb_build_object(
    'ok', true,
    'idempotent', false,
    'order_id', v_order.id,
    'enrollment_id', v_enrollment.id
  );
end;
$$;

revoke all on function public.mark_order_paid_and_enroll(bigint, integer, text, text) from public, anon, authenticated;
grant execute on function public.mark_order_paid_and_enroll(bigint, integer, text, text) to service_role;

-- Student progress mutation strictly via RPC
create or replace function public.mark_lesson_completed(
  p_course_id uuid,
  p_lesson_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_enrollment public.enrollments%rowtype;
  v_lesson_exists boolean;
  v_total_published integer;
  v_completed_ids uuid[];
  v_completed_at timestamptz;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_enrollment
  from public.enrollments
  where user_id = v_uid
    and course_id = p_course_id
    and status = 'active'
    and access_until > timezone('utc', now())
  for update;

  if not found then
    raise exception 'Active enrollment required';
  end if;

  select exists (
    select 1 from public.lessons
    where id = p_lesson_id
      and course_id = p_course_id
      and is_published = true
  ) into v_lesson_exists;

  if not v_lesson_exists then
    raise exception 'Published lesson not found in course';
  end if;

  if p_lesson_id = any(v_enrollment.completed_lesson_ids) then
    v_completed_ids := v_enrollment.completed_lesson_ids;
  else
    v_completed_ids := array_append(v_enrollment.completed_lesson_ids, p_lesson_id);
  end if;

  select count(*) into v_total_published
  from public.lessons
  where course_id = p_course_id
    and is_published = true;

  if v_total_published > 0 and coalesce(array_length(v_completed_ids, 1), 0) >= v_total_published then
    v_completed_at := coalesce(v_enrollment.completed_at, timezone('utc', now()));
  else
    v_completed_at := null;
  end if;

  update public.enrollments
  set completed_lesson_ids = v_completed_ids,
      last_lesson_id = p_lesson_id,
      completed_at = v_completed_at
  where id = v_enrollment.id;

  return jsonb_build_object(
    'completed_lesson_ids', v_completed_ids,
    'total_published', v_total_published,
    'completed_at', v_completed_at
  );
end;
$$;

revoke all on function public.mark_lesson_completed(uuid, uuid) from public, anon;
grant execute on function public.mark_lesson_completed(uuid, uuid) to authenticated;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.orders enable row level security;
alter table public.enrollments enable row level security;
alter table public.submissions enable row level security;

-- PROFILES policies
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "profiles_update_own_no_role_change"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from public.profiles where id = auth.uid())
  );

create policy "profiles_admin_all"
  on public.profiles for all
  using (public.is_admin())
  with check (public.is_admin());

-- COURSES policies
create policy "courses_public_read_published"
  on public.courses for select
  using (
    is_published = true
    or instructor_id = auth.uid()
    or public.is_admin()
  );

create policy "courses_instructor_manage_own"
  on public.courses for all
  using (instructor_id = auth.uid() or public.is_admin())
  with check (instructor_id = auth.uid() or public.is_admin());

-- LESSONS policies
create policy "lessons_select_preview_or_enrolled"
  on public.lessons for select
  using (
    public.is_admin()
    or public.is_course_instructor(course_id)
    or (
      is_published = true
      and exists (select 1 from public.courses c where c.id = course_id and c.is_published = true)
      and (is_preview = true or public.has_active_enrollment(course_id))
    )
  );

create policy "lessons_instructor_manage"
  on public.lessons for all
  using (public.is_course_instructor(course_id) or public.is_admin())
  with check (public.is_course_instructor(course_id) or public.is_admin());

-- ORDERS policies (client can ONLY read own; writes strictly via service_role Edge Functions)
create policy "orders_select_own_or_admin"
  on public.orders for select
  using (user_id = auth.uid() or public.is_admin());

-- ENROLLMENTS policies (client can ONLY read own; writes strictly via webhook RPC)
create policy "enrollments_select_own_or_instructor_or_admin"
  on public.enrollments for select
  using (
    user_id = auth.uid()
    or public.is_course_instructor(course_id)
    or public.is_admin()
  );

-- SUBMISSIONS policies
create policy "submissions_select_own_or_instructor_or_admin"
  on public.submissions for select
  using (
    user_id = auth.uid()
    or public.is_course_instructor(course_id)
    or public.is_admin()
  );

create policy "submissions_insert_enrolled_student"
  on public.submissions for insert
  with check (
    user_id = auth.uid()
    and public.has_active_enrollment(course_id)
    and storage_path like (auth.uid()::text || '/' || course_id::text || '/%')
  );

create policy "submissions_instructor_review"
  on public.submissions for update
  using (public.is_course_instructor(course_id) or public.is_admin())
  with check (public.is_course_instructor(course_id) or public.is_admin());

-- ============================================================================
-- PRIVATE STORAGE BUCKET: student-submissions (max 50MB)
-- Path convention: {user_id}/{course_id}/{uuid-filename}
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'student-submissions',
  'student-submissions',
  false,
  52428800,
  array['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/mp4', 'audio/m4a', 'audio/x-m4a', 'application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do update
  set public = false,
      file_size_limit = 52428800;

create policy "student_submissions_upload_own_enrolled"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'student-submissions'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.has_active_enrollment(((storage.foldername(name))[2])::uuid)
  );

create policy "student_submissions_read_authorized"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'student-submissions'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
      or public.is_course_instructor(((storage.foldername(name))[2])::uuid)
    )
  );
