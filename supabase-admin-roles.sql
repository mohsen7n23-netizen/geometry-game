-- راه‌اندازی نقش مدیر اصلی و دسترسی پایه‌ای آموزگاران
-- پیش از اجرا از پایگاه داده پشتیبان تهیه کنید.
-- مدیر اصلی را پس از اجرای این فایل با دستور نمونه انتهای فایل ارتقا دهید.

create table if not exists public.school_teacher_access (
 user_id uuid primary key references auth.users(id) on delete cascade,
 grades integer[] not null check (cardinality(grades)>0 and grades <@ array[2,6]::integer[]),
 active boolean not null default true,
 updated_at timestamptz not null default now()
);
alter table public.school_teacher_access enable row level security;
revoke all on public.school_teacher_access from anon,authenticated;
grant select on public.school_teacher_access to authenticated;
drop policy if exists "users read own teacher access" on public.school_teacher_access;
create policy "users read own teacher access" on public.school_teacher_access
for select to authenticated
using (user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');

create or replace function public.school_has_grade(p_grade integer)
returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select
   coalesce(auth.jwt()->'app_metadata'->>'role','')='admin'
   or (
     coalesce(auth.jwt()->'app_metadata'->>'role','')='teacher'
     and exists (
       select 1 from public.school_teacher_access a
       where a.user_id=auth.uid() and a.active=true and p_grade=any(a.grades)
     )
   );
$$;
revoke all on function public.school_has_grade(integer) from public,anon;
grant execute on function public.school_has_grade(integer) to authenticated;

-- برای جلوگیری از باقی‌ماندن policyهای قدیمی و دسترسی‌های گسترده،
-- policyهای جداول زیر بازسازی می‌شوند.
do $$
declare p record;
begin
 for p in select schemaname,tablename,policyname from pg_policies
  where schemaname='public' and tablename in
  ('school_posts','school_lesson_plans','school_students','school_student_assessments',
   'school_roster_passwords','school_student_report_passwords','school_exams',
   'school_exam_keys','school_exam_submissions','parent_messages','geometry_results')
 loop
  execute format('drop policy if exists %I on %I.%I',p.policyname,p.schemaname,p.tablename);
 end loop;
end $$;

-- فعال‌سازی RLS برای همه جداول تحت مدیریت این migration
alter table public.school_posts enable row level security;
alter table public.school_lesson_plans enable row level security;
alter table public.school_students enable row level security;
alter table public.school_student_assessments enable row level security;
alter table public.school_roster_passwords enable row level security;
alter table public.school_student_report_passwords enable row level security;
alter table public.school_exams enable row level security;
alter table public.school_exam_keys enable row level security;
alter table public.school_exam_submissions enable row level security;
alter table public.parent_messages enable row level security;
alter table public.geometry_results enable row level security;

-- محتوای آموزشی برای دانش‌آموزان قابل خواندن می‌ماند؛ تغییر آن فقط برای پایه مجاز است.
create policy "public reads school posts" on public.school_posts
for select to anon,authenticated using (true);
create policy "scoped staff inserts school posts" on public.school_posts
for insert to authenticated with check (public.school_has_grade(grade));
create policy "scoped staff updates school posts" on public.school_posts
for update to authenticated using (public.school_has_grade(grade)) with check (public.school_has_grade(grade));
create policy "scoped staff deletes school posts" on public.school_posts
for delete to authenticated using (public.school_has_grade(grade));

-- طرح درس‌ها: خواندن عمومی محتوای منتشرشده، مدیریت محدود به پایه مجاز
revoke all on public.school_lesson_plans from anon;
grant select,insert,update,delete on public.school_lesson_plans to authenticated;
create policy "scoped staff reads lesson plans" on public.school_lesson_plans
for select to authenticated using (public.school_has_grade(grade));
create policy "scoped staff manages lesson plans" on public.school_lesson_plans
for all to authenticated using (public.school_has_grade(grade)) with check (public.school_has_grade(grade));

-- فهرست دانش‌آموزان و ارزشیابی‌های توصیفی
create policy "scoped staff manages school students" on public.school_students
for all to authenticated using (public.school_has_grade(grade)) with check (public.school_has_grade(grade));
create policy "scoped staff manages student assessments" on public.school_student_assessments
for all to authenticated
using (exists(select 1 from public.school_students s where s.id=student_id and public.school_has_grade(s.grade)))
with check (exists(select 1 from public.school_students s where s.id=student_id and public.school_has_grade(s.grade)));
create policy "scoped staff manages roster passwords" on public.school_roster_passwords
for all to authenticated using (public.school_has_grade(grade)) with check (public.school_has_grade(grade));
create policy "scoped staff manages student report passwords" on public.school_student_report_passwords
for all to authenticated
using (exists(select 1 from public.school_students s where s.id=student_id and public.school_has_grade(s.grade)))
with check (exists(select 1 from public.school_students s where s.id=student_id and public.school_has_grade(s.grade)));

-- آزمون‌ها و کارنامه آزمون
create policy "public reads exam questions" on public.school_exams
for select to anon,authenticated using (true);
create policy "scoped staff manages exams" on public.school_exams
for all to authenticated using (public.school_has_grade(grade)) with check (public.school_has_grade(grade));
create policy "scoped staff manages answer keys" on public.school_exam_keys
for all to authenticated
using (exists(select 1 from public.school_exams e where e.id=exam_id and public.school_has_grade(e.grade)))
with check (exists(select 1 from public.school_exams e where e.id=exam_id and public.school_has_grade(e.grade)));
create policy "scoped staff reads exam submissions" on public.school_exam_submissions
for select to authenticated using (exists(select 1 from public.school_exams e where e.id=exam_id and public.school_has_grade(e.grade)));
create policy "scoped staff updates exam submissions" on public.school_exam_submissions
for update to authenticated using (exists(select 1 from public.school_exams e where e.id=exam_id and public.school_has_grade(e.grade)))
with check (exists(select 1 from public.school_exams e where e.id=exam_id and public.school_has_grade(e.grade)));
create policy "scoped staff deletes exam submissions" on public.school_exam_submissions
for delete to authenticated using (exists(select 1 from public.school_exams e where e.id=exam_id and public.school_has_grade(e.grade)));

-- پیام والدین دارای grade است؛ ارسال عمومی مجاز، مشاهده و حذف فقط برای پایه مجاز
grant insert on public.parent_messages to anon,authenticated;
grant select,update,delete on public.parent_messages to authenticated;
create policy "public sends parent messages" on public.parent_messages
for insert to anon,authenticated with check (grade in (2,6));
create policy "scoped staff reads parent messages" on public.parent_messages
for select to authenticated using (public.school_has_grade(grade));
create policy "scoped staff updates parent messages" on public.parent_messages
for update to authenticated using (public.school_has_grade(grade)) with check (public.school_has_grade(grade));
create policy "scoped staff deletes parent messages" on public.parent_messages
for delete to authenticated using (public.school_has_grade(grade));

-- نتایج بازی پایه دارند؛ داده‌های قدیمی با grade خالی فقط برای مدیر قابل مشاهده می‌مانند.
alter table public.geometry_results add column if not exists grade integer check (grade in (2,6));
grant insert on public.geometry_results to anon,authenticated;
grant select,update,delete on public.geometry_results to authenticated;
create policy "public submits game results" on public.geometry_results
for insert to anon,authenticated with check (
 grade in (2,6) and score between 0 and 20 and correct_answers between 0 and 10 and wrong_answers between 0 and 10
);
create policy "scoped staff reads game results" on public.geometry_results
for select to authenticated using (grade is null and (auth.jwt()->'app_metadata'->>'role')='admin' or public.school_has_grade(grade));
create policy "scoped staff updates game results" on public.geometry_results
for update to authenticated using (grade is null and (auth.jwt()->'app_metadata'->>'role')='admin' or public.school_has_grade(grade))
with check (grade is null and (auth.jwt()->'app_metadata'->>'role')='admin' or public.school_has_grade(grade));
create policy "scoped staff deletes game results" on public.geometry_results
for delete to authenticated using (grade is null and (auth.jwt()->'app_metadata'->>'role')='admin' or public.school_has_grade(grade));

-- فهرست دانش‌آموزان دیگر از بخش دانش‌آموزی نمایش داده نمی‌شود؛ RPC عمومی قدیمی حذف می‌شود.
revoke all on function public.student_roster_access(integer,text) from public,anon,authenticated;
drop function if exists public.student_roster_access(integer,text);
revoke all on function public.set_school_roster_password(integer,text) from public,anon,authenticated;
drop function if exists public.set_school_roster_password(integer,text);

-- نمونه ارتقای حساب فعلی مدیر (UUID را از Authentication > Users بردارید):
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb)
--   || '{"role":"admin","grades":[2,6],"active":true}'::jsonb
-- where id = 'PUT-EXISTING-ADMIN-USER-UUID-HERE';
-- پس از ارتقا، مدیر باید یک‌بار خارج و دوباره وارد شود تا JWT تازه دریافت کند.
