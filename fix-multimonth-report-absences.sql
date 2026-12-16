-- اصلاح نمایش تعداد غیبت در کارنامه دانش‌آموز
-- این فایل را یک‌بار در Supabase > SQL Editor اجرا کنید.

alter table public.school_student_assessments
  add column if not exists monthly_absences integer;

create or replace function public.student_report_access(
 p_grade integer,
 p_first_name text,
 p_last_name text,
 p_national_id text,
 p_password text
) returns jsonb
language plpgsql
security definer
set search_path=public,extensions
as $$
declare
 matched_id bigint;
 report_json jsonb;
begin
 if p_grade not in (1,2,3,4,5,6) or p_password is null then
  return jsonb_build_object('ok',false,'message','اطلاعات واردشده صحیح نیست.');
 end if;
 if nullif(trim(p_national_id),'') is not null then
  select s.id into matched_id from public.school_students s
  where s.grade=p_grade and s.national_id=trim(p_national_id) limit 1;
 elsif nullif(trim(p_first_name),'') is not null and nullif(trim(p_last_name),'') is not null then
  select s.id into matched_id from public.school_students s
  where s.grade=p_grade
   and lower(trim(s.first_name))=lower(trim(p_first_name))
   and lower(trim(s.last_name))=lower(trim(p_last_name)) limit 1;
 else
  return jsonb_build_object('ok',false,'message','اطلاعات واردشده صحیح نیست.');
 end if;
 if matched_id is null or not exists(
  select 1 from public.school_student_report_passwords p
  where p.student_id=matched_id
   and extensions.crypt(p_password,p.password_hash)=p.password_hash
 ) then
  return jsonb_build_object('ok',false,'message','اطلاعات واردشده صحیح نیست یا رمز کارنامه هنوز تعیین نشده است.');
 end if;
 select jsonb_build_object(
  'id',s.id,'grade',s.grade,'first_name',s.first_name,'last_name',s.last_name,'father_name',s.father_name,
  'assessments',coalesce((
   select jsonb_agg(jsonb_build_object(
    'subject',a.subject,'term',a.term,'descriptive_grade',a.descriptive_grade,
    'teacher_note',a.teacher_note,'assessment_date',a.assessment_date,
    'monthly_absences',a.monthly_absences
   ) order by a.assessment_date desc,a.id desc)
   from public.school_student_assessments a where a.student_id=s.id
  ),'[]'::jsonb)
 ) into report_json
 from public.school_students s where s.id=matched_id;
 return jsonb_build_object('ok',true,'student',report_json);
end;
$$;

revoke all on function public.student_report_access(integer,text,text,text,text) from public;
grant execute on function public.student_report_access(integer,text,text,text,text) to anon,authenticated;
