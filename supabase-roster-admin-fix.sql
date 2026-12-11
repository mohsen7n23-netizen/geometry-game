-- رفع دسترسی‌های لازم برای مدیریت فهرست دانش‌آموزان توسط حساب مدیر
-- این اسکریپت هیچ داده‌ای را حذف یا بازنویسی نمی‌کند.
begin;

grant usage, select on sequence public.school_students_id_seq to authenticated;
grant usage, select on sequence public.school_student_assessments_id_seq to authenticated;

grant select, insert, update, delete on public.school_students to authenticated;
grant select, insert, update, delete on public.school_student_assessments to authenticated;
grant select, insert, update, delete on public.school_roster_passwords to authenticated;

drop policy if exists "admin manages school students" on public.school_students;
create policy "admin manages school students"
on public.school_students for all to authenticated
using (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin')
with check (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin');

drop policy if exists "admin manages student assessments" on public.school_student_assessments;
create policy "admin manages student assessments"
on public.school_student_assessments for all to authenticated
using (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin')
with check (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin');

drop policy if exists "admin manages roster passwords" on public.school_roster_passwords;
create policy "admin manages roster passwords"
on public.school_roster_passwords for all to authenticated
using (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin')
with check (coalesce(auth.jwt()->'app_metadata'->>'role','') = 'admin');

create or replace function public.set_school_roster_password(p_grade integer, p_password text)
returns boolean
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $$
begin
  if auth.uid() is null
     or coalesce(auth.jwt()->'app_metadata'->>'role','') <> 'admin' then
    raise exception 'حساب مدیر شناسایی نشد؛ یک‌بار خارج شو و دوباره وارد شو.';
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

revoke all on function public.set_school_roster_password(integer,text) from public, anon;
grant execute on function public.set_school_roster_password(integer,text) to authenticated;

commit;
