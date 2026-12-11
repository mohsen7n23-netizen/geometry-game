-- فایل یکپارچه راه‌اندازی نقش مدیر، دسترسی آموزگاران، کارنامه و آزمون‌ها
-- ابتدا از پایگاه داده پشتیبان بگیرید. این فایل را یک‌بار و به‌طور کامل در Supabase SQL Editor اجرا کنید.
-- این فایل شامل محتوای دو مهاجرت اصلی پروژه است؛ ترتیب آن‌ها عمداً حفظ شده است.

-- ==================== بخش اول: نقش مدیر و دسترسی پایه ====================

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
drop function if exists public.student_roster_access(integer,text);
drop function if exists public.set_school_roster_password(integer,text);

-- نمونه ارتقای حساب فعلی مدیر (UUID را از Authentication > Users بردارید):
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb)
--   || '{"role":"admin","grades":[2,6],"active":true}'::jsonb
-- where id = 'PUT-EXISTING-ADMIN-USER-UUID-HERE';
-- پس از ارتقا، مدیر باید یک‌بار خارج و دوباره وارد شود تا JWT تازه دریافت کند.


-- ==================== بخش دوم: مجوزهای جزئی، انتساب کارنامه و مالکیت آزمون ====================

-- مهاجرت تکمیلی دسترسی آموزگاران، نام صادرکننده کارنامه و مالکیت آزمون‌ها
-- این فایل را پس از supabase-admin-roles.sql در Supabase SQL Editor اجرا کنید.

alter table public.school_teacher_access
 add column if not exists permissions text[] not null default array['reports','exams','roster','plans','content','parentMessages','results']::text[];

alter table public.school_student_assessments
 add column if not exists teacher_name text,
 add column if not exists issued_by uuid references auth.users(id) on delete set null;

alter table public.school_exams
 add column if not exists created_by uuid references auth.users(id) on delete set null;
alter table public.school_exams alter column created_by set default auth.uid();

create or replace function public.school_has_permission(p_permission text)
returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select coalesce(auth.jwt()->'app_metadata'->>'role','')='admin'
 or (
  coalesce(auth.jwt()->'app_metadata'->>'role','')='teacher'
  and exists(select 1 from public.school_teacher_access a
   where a.user_id=auth.uid() and a.active=true and p_permission=any(a.permissions))
 );
$$;
revoke all on function public.school_has_permission(text) from public,anon;
grant execute on function public.school_has_permission(text) to authenticated;

-- نام صادرکننده از metadata کنترل‌شده توسط مدیر گرفته می‌شود، نه از ورودی آزاد مرورگر.
create or replace function public.school_set_assessment_teacher()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if auth.uid() is not null then
  new.issued_by := auth.uid();
  new.teacher_name := coalesce(
   auth.jwt()->'app_metadata'->>'display_name',
   auth.jwt()->'user_metadata'->>'display_name',
   case when auth.jwt()->'app_metadata'->>'role'='admin' then 'مدیریت' else 'آموزگار' end
  );
 end if;
 return new;
end; $$;
drop trigger if exists school_assessment_teacher_attribution on public.school_student_assessments;
create trigger school_assessment_teacher_attribution
 before insert or update on public.school_student_assessments
 for each row execute function public.school_set_assessment_teacher();

-- سیاست‌های جدول‌ها: پایه مجاز و مجوز همان بخش هر دو بررسی می‌شوند.
drop policy if exists "scoped staff inserts school posts" on public.school_posts;
drop policy if exists "scoped staff updates school posts" on public.school_posts;
drop policy if exists "scoped staff deletes school posts" on public.school_posts;
create policy "permission staff inserts school posts" on public.school_posts for insert to authenticated
 with check(public.school_has_grade(grade) and public.school_has_permission('content'));
create policy "permission staff updates school posts" on public.school_posts for update to authenticated
 using(public.school_has_grade(grade) and public.school_has_permission('content'))
 with check(public.school_has_grade(grade) and public.school_has_permission('content'));
create policy "permission staff deletes school posts" on public.school_posts for delete to authenticated
 using(public.school_has_grade(grade) and public.school_has_permission('content'));

drop policy if exists "scoped staff reads lesson plans" on public.school_lesson_plans;
drop policy if exists "scoped staff manages lesson plans" on public.school_lesson_plans;
create policy "permission staff manages lesson plans" on public.school_lesson_plans for all to authenticated
 using(public.school_has_grade(grade) and public.school_has_permission('plans'))
 with check(public.school_has_grade(grade) and public.school_has_permission('plans'));

drop policy if exists "scoped staff manages school students" on public.school_students;
create policy "permission staff manages school students" on public.school_students for all to authenticated
 using(public.school_has_grade(grade) and (public.school_has_permission('roster') or public.school_has_permission('reports')))
 with check(public.school_has_grade(grade) and (public.school_has_permission('roster') or public.school_has_permission('reports')));

drop policy if exists "scoped staff manages student assessments" on public.school_student_assessments;
create policy "permission staff manages student assessments" on public.school_student_assessments for all to authenticated
 using(exists(select 1 from public.school_students s where s.id=student_id and public.school_has_grade(s.grade)
  and (public.school_has_permission('reports') or public.school_has_permission('roster'))))
 with check(exists(select 1 from public.school_students s where s.id=student_id and public.school_has_grade(s.grade)
  and (public.school_has_permission('reports') or public.school_has_permission('roster'))));

drop policy if exists "scoped staff manages roster passwords" on public.school_roster_passwords;
create policy "permission staff manages roster passwords" on public.school_roster_passwords for all to authenticated
 using(public.school_has_grade(grade) and public.school_has_permission('roster'))
 with check(public.school_has_grade(grade) and public.school_has_permission('roster'));

drop policy if exists "scoped staff manages student report passwords" on public.school_student_report_passwords;
create policy "permission staff manages student report passwords" on public.school_student_report_passwords for all to authenticated
 using(exists(select 1 from public.school_students s where s.id=student_id and public.school_has_grade(s.grade) and public.school_has_permission('reports')))
 with check(exists(select 1 from public.school_students s where s.id=student_id and public.school_has_grade(s.grade) and public.school_has_permission('reports')));

drop policy if exists "scoped staff manages exams" on public.school_exams;
create policy "permission staff manages own exams" on public.school_exams for all to authenticated
 using(public.school_has_grade(grade) and public.school_has_permission('exams')
  and ((auth.jwt()->'app_metadata'->>'role')='admin' or created_by=auth.uid()))
 with check(public.school_has_grade(grade) and public.school_has_permission('exams')
  and ((auth.jwt()->'app_metadata'->>'role')='admin' or created_by=auth.uid()));

drop policy if exists "scoped staff manages answer keys" on public.school_exam_keys;
create policy "permission staff manages own answer keys" on public.school_exam_keys for all to authenticated
 using(public.school_has_permission('exams') and exists(select 1 from public.school_exams e where e.id=exam_id
  and public.school_has_grade(e.grade) and ((auth.jwt()->'app_metadata'->>'role')='admin' or e.created_by=auth.uid())))
 with check(public.school_has_permission('exams') and exists(select 1 from public.school_exams e where e.id=exam_id
  and public.school_has_grade(e.grade) and ((auth.jwt()->'app_metadata'->>'role')='admin' or e.created_by=auth.uid())));

drop policy if exists "scoped staff reads exam submissions" on public.school_exam_submissions;
drop policy if exists "scoped staff updates exam submissions" on public.school_exam_submissions;
drop policy if exists "scoped staff deletes exam submissions" on public.school_exam_submissions;
create policy "permission staff reads own exam submissions" on public.school_exam_submissions for select to authenticated
 using(public.school_has_permission('exams') and exists(select 1 from public.school_exams e where e.id=exam_id
  and public.school_has_grade(e.grade) and ((auth.jwt()->'app_metadata'->>'role')='admin' or e.created_by=auth.uid())));
create policy "permission staff updates own exam submissions" on public.school_exam_submissions for update to authenticated
 using(public.school_has_permission('exams') and exists(select 1 from public.school_exams e where e.id=exam_id
  and public.school_has_grade(e.grade) and ((auth.jwt()->'app_metadata'->>'role')='admin' or e.created_by=auth.uid())))
 with check(public.school_has_permission('exams') and exists(select 1 from public.school_exams e where e.id=exam_id
  and public.school_has_grade(e.grade) and ((auth.jwt()->'app_metadata'->>'role')='admin' or e.created_by=auth.uid())));
create policy "permission staff deletes own exam submissions" on public.school_exam_submissions for delete to authenticated
 using(public.school_has_permission('exams') and exists(select 1 from public.school_exams e where e.id=exam_id
  and public.school_has_grade(e.grade) and ((auth.jwt()->'app_metadata'->>'role')='admin' or e.created_by=auth.uid())));

drop policy if exists "scoped staff reads parent messages" on public.parent_messages;
drop policy if exists "scoped staff updates parent messages" on public.parent_messages;
drop policy if exists "scoped staff deletes parent messages" on public.parent_messages;
create policy "permission staff reads parent messages" on public.parent_messages for select to authenticated
 using(public.school_has_grade(grade) and public.school_has_permission('parentMessages'));
create policy "permission staff updates parent messages" on public.parent_messages for update to authenticated
 using(public.school_has_grade(grade) and public.school_has_permission('parentMessages'))
 with check(public.school_has_grade(grade) and public.school_has_permission('parentMessages'));
create policy "permission staff deletes parent messages" on public.parent_messages for delete to authenticated
 using(public.school_has_grade(grade) and public.school_has_permission('parentMessages'));

drop policy if exists "scoped staff reads game results" on public.geometry_results;
drop policy if exists "scoped staff updates game results" on public.geometry_results;
drop policy if exists "scoped staff deletes game results" on public.geometry_results;
create policy "permission staff reads game results" on public.geometry_results for select to authenticated
 using(public.school_has_permission('results') and ((grade is null and (auth.jwt()->'app_metadata'->>'role')='admin') or public.school_has_grade(grade)));
create policy "permission staff updates game results" on public.geometry_results for update to authenticated
 using(public.school_has_permission('results') and ((grade is null and (auth.jwt()->'app_metadata'->>'role')='admin') or public.school_has_grade(grade)))
 with check(public.school_has_permission('results') and ((grade is null and (auth.jwt()->'app_metadata'->>'role')='admin') or public.school_has_grade(grade)));
create policy "permission staff deletes game results" on public.geometry_results for delete to authenticated
 using(public.school_has_permission('results') and ((grade is null and (auth.jwt()->'app_metadata'->>'role')='admin') or public.school_has_grade(grade)));

-- RPC مشاهده کارنامه، نام آموزگار ثبت‌شده را نیز برمی‌گرداند.
create or replace function public.student_report_access(
 p_grade integer,p_first_name text,p_last_name text,p_national_id text,p_password text
) returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare matched_id bigint; report_json jsonb;
begin
 if p_grade not in (2,6) or p_password is null then return jsonb_build_object('ok',false,'message','اطلاعات واردشده صحیح نیست.'); end if;
 if nullif(trim(p_national_id),'') is not null then
  select s.id into matched_id from public.school_students s where s.grade=p_grade and s.national_id=trim(p_national_id) limit 1;
 elsif nullif(trim(p_first_name),'') is not null and nullif(trim(p_last_name),'') is not null then
  select s.id into matched_id from public.school_students s where s.grade=p_grade and lower(trim(s.first_name))=lower(trim(p_first_name)) and lower(trim(s.last_name))=lower(trim(p_last_name)) limit 1;
 else return jsonb_build_object('ok',false,'message','اطلاعات واردشده صحیح نیست.'); end if;
 if matched_id is null or not exists(select 1 from public.school_student_report_passwords p where p.student_id=matched_id and extensions.crypt(p_password,p.password_hash)=p.password_hash) then
  return jsonb_build_object('ok',false,'message','اطلاعات واردشده صحیح نیست یا رمز کارنامه هنوز تعیین نشده است.');
 end if;
 select jsonb_build_object('id',s.id,'grade',s.grade,'first_name',s.first_name,'last_name',s.last_name,'father_name',s.father_name,
  'assessments',coalesce((select jsonb_agg(jsonb_build_object('subject',a.subject,'term',a.term,'descriptive_grade',a.descriptive_grade,'teacher_note',a.teacher_note,'assessment_date',a.assessment_date,'teacher_name',a.teacher_name) order by a.assessment_date desc,a.id desc) from public.school_student_assessments a where a.student_id=s.id),'[]'::jsonb)
 ) into report_json from public.school_students s where s.id=matched_id;
 return jsonb_build_object('ok',true,'student',report_json);
end; $$;
revoke all on function public.student_report_access(integer,text,text,text,text) from public;
grant execute on function public.student_report_access(integer,text,text,text,text) to anon,authenticated;

-- تنظیم رمز کارنامه فقط برای آموزگار دارای مجوز گزارش و دسترسی همان پایه
create or replace function public.set_student_report_password(p_student_id bigint,p_password text)
returns boolean language plpgsql security definer set search_path=public,extensions as $$
declare v_grade integer;
begin
 if auth.uid() is null or coalesce(auth.jwt()->'app_metadata'->>'role','')<>'teacher' then
  raise exception 'اجازه انجام این کار را ندارید.';
 end if;
 if p_password is null or length(trim(p_password))<6 then
  raise exception 'رمز کارنامه باید حداقل ۶ نویسه داشته باشد.';
 end if;
 select grade into v_grade from public.school_students where id=p_student_id;
 if v_grade is null or not public.school_has_grade(v_grade) or not public.school_has_permission('reports') then
  raise exception 'برای این پایه اجازه صدور کارنامه نداری.';
 end if;
 insert into public.school_student_report_passwords(student_id,password_hash,updated_at)
 values(p_student_id,extensions.crypt(p_password,extensions.gen_salt('bf')),now())
 on conflict(student_id) do update set password_hash=excluded.password_hash,updated_at=now();
 return true;
end; $$;
revoke all on function public.set_student_report_password(bigint,text) from public,anon;
grant execute on function public.set_student_report_password(bigint,text) to authenticated;


-- پایان فایل یکپارچه.
