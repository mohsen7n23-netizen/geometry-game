-- راه‌اندازی نقش مدیر اصلی و دسترسی پایه‌ای آموزگاران
-- این فایل را پس از تهیه پشتیبان، در Supabase SQL Editor اجرا کنید.

create or replace function public.school_has_grade(p_grade integer)
returns boolean
language sql
stable
as $$
  select
    coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin'
    or (
      coalesce(auth.jwt()->'app_metadata'->>'role','') = 'teacher'
      and coalesce(auth.jwt()->'app_metadata'->'active' = 'false'::jsonb,false) = false
      and coalesce(auth.jwt()->'app_metadata'->'grades','[]'::jsonb) ? p_grade::text
    );
$$;

-- school_posts: محتوا برای دانش‌آموزان قابل خواندن است؛ نوشتن فقط برای پایه مجاز
drop policy if exists "teacher can publish school posts" on public.school_posts;
drop policy if exists "teacher can edit school posts" on public.school_posts;
drop policy if exists "teacher can delete school posts" on public.school_posts;
create policy "scoped staff publish school posts" on public.school_posts
for insert to authenticated with check (public.school_has_grade(grade));
create policy "scoped staff edit school posts" on public.school_posts
for update to authenticated using (public.school_has_grade(grade)) with check (public.school_has_grade(grade));
create policy "scoped staff delete school posts" on public.school_posts
for delete to authenticated using (public.school_has_grade(grade));

-- طرح درس‌ها
drop policy if exists "Teacher manages lesson plans" on public.school_lesson_plans;
create policy "scoped staff manages lesson plans" on public.school_lesson_plans
for all to authenticated using (public.school_has_grade(grade)) with check (public.school_has_grade(grade));

-- فهرست دانش‌آموزان و ارزشیابی‌ها
drop policy if exists "teacher manages school students" on public.school_students;
create policy "scoped staff manages school students" on public.school_students
for all to authenticated using (public.school_has_grade(grade)) with check (public.school_has_grade(grade));

drop policy if exists "teacher manages student assessments" on public.school_student_assessments;
create policy "scoped staff manages student assessments" on public.school_student_assessments
for all to authenticated
using (exists(select 1 from public.school_students s where s.id=student_id and public.school_has_grade(s.grade)))
with check (exists(select 1 from public.school_students s where s.id=student_id and public.school_has_grade(s.grade)));

drop policy if exists "teacher manages roster passwords" on public.school_roster_passwords;
create policy "scoped staff manages roster passwords" on public.school_roster_passwords
for all to authenticated using (public.school_has_grade(grade)) with check (public.school_has_grade(grade));

drop policy if exists "teacher manages student report passwords" on public.school_student_report_passwords;
create policy "scoped staff manages student report passwords" on public.school_student_report_passwords
for all to authenticated
using (exists(select 1 from public.school_students s where s.id=student_id and public.school_has_grade(s.grade)))
with check (exists(select 1 from public.school_students s where s.id=student_id and public.school_has_grade(s.grade)));

-- آزمون‌ها و پاسخ‌نامه‌ها
drop policy if exists "Teacher manages exams" on public.school_exams;
create policy "scoped staff manages exams" on public.school_exams
for all to authenticated using (public.school_has_grade(grade)) with check (public.school_has_grade(grade));

drop policy if exists "Teacher manages answer keys" on public.school_exam_keys;
create policy "scoped staff manages answer keys" on public.school_exam_keys
for all to authenticated
using (exists(select 1 from public.school_exams e where e.id=exam_id and public.school_has_grade(e.grade)))
with check (exists(select 1 from public.school_exams e where e.id=exam_id and public.school_has_grade(e.grade)));

drop policy if exists "Teacher reads exam submissions" on public.school_exam_submissions;
drop policy if exists "Teacher edits exam submissions" on public.school_exam_submissions;
drop policy if exists "Teacher deletes exam submissions" on public.school_exam_submissions;
create policy "scoped staff reads exam submissions" on public.school_exam_submissions
for select to authenticated using (exists(select 1 from public.school_exams e where e.id=exam_id and public.school_has_grade(e.grade)));
create policy "scoped staff edits exam submissions" on public.school_exam_submissions
for update to authenticated using (exists(select 1 from public.school_exams e where e.id=exam_id and public.school_has_grade(e.grade)))
with check (exists(select 1 from public.school_exams e where e.id=exam_id and public.school_has_grade(e.grade)));
create policy "scoped staff deletes exam submissions" on public.school_exam_submissions
for delete to authenticated using (exists(select 1 from public.school_exams e where e.id=exam_id and public.school_has_grade(e.grade)));

-- پیام والدین دارای ستون grade است.
alter table public.parent_messages enable row level security;
drop policy if exists "scoped staff reads parent messages" on public.parent_messages;
drop policy if exists "scoped staff deletes parent messages" on public.parent_messages;
create policy "scoped staff reads parent messages" on public.parent_messages
for select to authenticated using (public.school_has_grade(grade));
create policy "scoped staff deletes parent messages" on public.parent_messages
for delete to authenticated using (public.school_has_grade(grade));

-- geometry_results فاقد ستون پایه است؛ تا زمان افزودن پایه به نتایج،
-- فقط مدیر اصلی می‌تواند آن‌ها را مشاهده یا مدیریت کند.
alter table public.geometry_results enable row level security;
drop policy if exists "teacher can read results" on public.geometry_results;
drop policy if exists "teacher can edit geometry results" on public.geometry_results;
drop policy if exists "teacher can delete geometry results" on public.geometry_results;
create policy "admin reads ungraded geometry results" on public.geometry_results
for select to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin');
create policy "admin edits ungraded geometry results" on public.geometry_results
for update to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin')
with check ((auth.jwt()->'app_metadata'->>'role')='admin');
create policy "admin deletes ungraded geometry results" on public.geometry_results
for delete to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin');

-- نقش فعلی مدیر را فقط پس از یافتن UUID حساب درست، جداگانه به admin ارتقا دهید.
-- نمونه (UUID را از Authentication > Users بردارید):
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"role":"admin","grades":[2,6],"active":true}'::jsonb
-- where id = 'PUT-EXISTING-ADMIN-USER-UUID-HERE';
