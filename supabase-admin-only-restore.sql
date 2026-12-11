-- بازیابی مدیریت تک‌حسابی مدرسه: فقط حساب اصلی مدیر
-- این اسکریپت داده‌های دانش‌آموزان، ارزشیابی‌ها، طرح درس‌ها و کارنامه‌ها را حذف نمی‌کند.
begin;

-- 1) حساب اصلی را مدیر کل می‌کند
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where lower(email) = lower('mohsen7n23@gmail.com');

-- 2) توابع دسترسی: مدیر اصلی به همه پایه‌ها و مجوزها دسترسی دارد
create or replace function public.school_has_grade(p_grade integer)
returns boolean
language sql stable security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin'
    or (
      coalesce(auth.jwt()->'app_metadata'->>'role','') = 'teacher'
      and exists (
        select 1 from public.school_teacher_access a
        where a.user_id = auth.uid()
          and a.active = true
          and p_grade = any(a.grades)
      )
    );
$$;

create or replace function public.school_has_permission(p_permission text)
returns boolean
language sql stable security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin'
    or (
      coalesce(auth.jwt()->'app_metadata'->>'role','') = 'teacher'
      and exists (
        select 1 from public.school_teacher_access a
        where a.user_id = auth.uid()
          and a.active = true
          and p_permission = any(a.permissions)
      )
    );
$$;

-- 3) مدیر اصلی بدون نیاز به جدول دسترسی آموزگاران رمز کارنامه تعیین می‌کند
create or replace function public.set_student_report_password(p_student_id bigint, p_password text)
returns boolean
language plpgsql security definer
set search_path to 'public', 'extensions'
as $$
declare
  v_role text := coalesce(auth.jwt()->'app_metadata'->>'role','');
  v_grade integer;
begin
  if auth.uid() is null or v_role not in ('admin','teacher') then
    raise exception 'فقط مدیر اصلی اجازه انجام این کار را دارد.';
  end if;
  if p_password is null or length(trim(p_password)) < 6 then
    raise exception 'رمز کارنامه باید حداقل ۶ نویسه داشته باشد.';
  end if;

  select grade into v_grade
  from public.school_students
  where id = p_student_id;

  if v_grade is null then
    raise exception 'دانش‌آموز پیدا نشد.';
  end if;

  if v_role <> 'admin'
     and (not public.school_has_grade(v_grade) or not public.school_has_permission('reports')) then
    raise exception 'برای این پایه اجازه صدور کارنامه نداری.';
  end if;

  insert into public.school_student_report_passwords(student_id,password_hash,updated_at)
  values(p_student_id, extensions.crypt(p_password, extensions.gen_salt('bf')), now())
  on conflict(student_id) do update
    set password_hash = excluded.password_hash, updated_at = now();

  return true;
end;
$$;

-- 4) تابع رمز فهرست دانش‌آموزان؛ مدیر اصلی تنها دارنده پنل مدیریت است
create or replace function public.set_school_roster_password(p_grade integer, p_password text)
returns boolean
language plpgsql security definer
set search_path to 'public', 'extensions'
as $$
begin
  if auth.uid() is null
     or coalesce(auth.jwt()->'app_metadata'->>'role','') <> 'admin' then
    raise exception 'فقط مدیر اصلی اجازه انجام این کار را دارد.';
  end if;
  if p_grade not in (2,6) then
    raise exception 'پایه نامعتبر است.';
  end if;
  if p_password is null or length(trim(p_password)) < 4 then
    raise exception 'رمز باید حداقل ۴ نویسه داشته باشد.';
  end if;

  insert into public.school_roster_passwords(grade,password_hash,updated_at)
  values(p_grade, extensions.crypt(p_password, extensions.gen_salt('bf')), now())
  on conflict(grade) do update
    set password_hash = excluded.password_hash, updated_at = now();

  return true;
end;
$$;

-- 5) دسترسی مدیریتی به فهرست، ارزشیابی‌ها و رمزها
grant select, insert, update, delete on public.school_students to authenticated;
grant select, insert, update, delete on public.school_student_assessments to authenticated;
grant select, insert, update, delete on public.school_roster_passwords to authenticated;
grant select, insert, update, delete on public.school_student_report_passwords to authenticated;

drop policy if exists "teacher manages school students" on public.school_students;
drop policy if exists "admin manages school students" on public.school_students;
create policy "admin manages school students"
on public.school_students for all to authenticated
using (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin')
with check (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin');

drop policy if exists "teacher manages student assessments" on public.school_student_assessments;
drop policy if exists "admin manages student assessments" on public.school_student_assessments;
create policy "admin manages student assessments"
on public.school_student_assessments for all to authenticated
using (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin')
with check (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin');

drop policy if exists "teacher manages roster passwords" on public.school_roster_passwords;
drop policy if exists "admin manages roster passwords" on public.school_roster_passwords;
create policy "admin manages roster passwords"
on public.school_roster_passwords for all to authenticated
using (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin')
with check (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin');

drop policy if exists "teacher manages student report passwords" on public.school_student_report_passwords;
drop policy if exists "admin manages student report passwords" on public.school_student_report_passwords;
create policy "admin manages student report passwords"
on public.school_student_report_passwords for all to authenticated
using (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin')
with check (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin');

-- 6) انتشار و ویرایش محتوای مدرسه فقط از حساب مدیر اصلی
grant select, insert, update, delete on public.school_posts to authenticated;
drop policy if exists "teacher can publish school posts" on public.school_posts;
drop policy if exists "teacher can edit school posts" on public.school_posts;
drop policy if exists "teacher can delete school posts" on public.school_posts;
drop policy if exists "admin manages school posts" on public.school_posts;
create policy "admin manages school posts"
on public.school_posts for all to authenticated
using (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin')
with check (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin');

-- 7) مشاهده، ویرایش و حذف نتایج بازی‌ها از پنل مدیر
grant select, update, delete on public.geometry_results to authenticated;
drop policy if exists "teacher can read results" on public.geometry_results;
drop policy if exists "teacher can edit geometry results" on public.geometry_results;
drop policy if exists "teacher can delete geometry results" on public.geometry_results;
drop policy if exists "admin manages geometry results" on public.geometry_results;
create policy "admin manages geometry results"
on public.geometry_results for all to authenticated
using (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin')
with check (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin');

-- 8) در صورت وجود جدول طرح درس، دسترسی کامل مدیر را بدون حذف داده فعال می‌کند
do $$
begin
  if to_regclass('public.school_lesson_plan') is not null then
    execute 'drop policy if exists "admin manages lesson plans" on public.school_lesson_plan';
    execute 'create policy "admin manages lesson plans" on public.school_lesson_plan for all to authenticated using (coalesce(auth.jwt()->''app_metadata''->>''role'','''') = ''admin'') with check (coalesce(auth.jwt()->''app_metadata''->>''role'','''') = ''admin'')';
  end if;
  if to_regclass('public.school_lesson_plans') is not null then
    execute 'drop policy if exists "admin manages lesson plans" on public.school_lesson_plans';
    execute 'create policy "admin manages lesson plans" on public.school_lesson_plans for all to authenticated using (coalesce(auth.jwt()->''app_metadata''->>''role'','''') = ''admin'') with check (coalesce(auth.jwt()->''app_metadata''->>''role'','''') = ''admin'')';
  end if;
end;
$$;

grant execute on function public.set_student_report_password(bigint,text) to authenticated;
grant execute on function public.set_school_roster_password(integer,text) to authenticated;

commit;

-- پس از اجرای موفق، از سایت خارج شو و دوباره با حساب اصلی وارد شو تا JWT جدید دریافت شود.
