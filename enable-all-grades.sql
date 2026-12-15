-- فعال‌سازی مدیریت پایه‌های اول تا ششم در آزمون، طرح درس، فهرست و کارنامه
-- داده‌های موجود حفظ می‌شوند؛ فقط محدودیت پایه به ۱ تا ۶ گسترش می‌یابد.
begin;
alter table public.school_exams drop constraint if exists school_exams_grade_check;
alter table public.school_exams add constraint school_exams_grade_check check (grade between 1 and 6);
alter table public.school_lesson_plans drop constraint if exists school_lesson_plans_grade_check;
alter table public.school_lesson_plans add constraint school_lesson_plans_grade_check check (grade between 1 and 6);
alter table public.school_students drop constraint if exists school_students_grade_check;
alter table public.school_students add constraint school_students_grade_check check (grade between 1 and 6);
alter table public.school_roster_passwords drop constraint if exists school_roster_passwords_grade_check;
alter table public.school_roster_passwords add constraint school_roster_passwords_grade_check check (grade between 1 and 6);

create or replace function public.set_school_roster_password(p_grade integer,p_password text)
returns boolean language plpgsql security definer set search_path=public,extensions as $$
begin
 if auth.uid() is null or coalesce(auth.jwt()->'app_metadata'->>'role','') <> 'admin' then raise exception 'اجازه انجام این کار را ندارید.'; end if;
 if p_grade not between 1 and 6 then raise exception 'پایه نامعتبر است.'; end if;
 if p_password is null or length(trim(p_password))<4 then raise exception 'رمز باید حداقل ۴ نویسه داشته باشد.'; end if;
 insert into public.school_roster_passwords(grade,password_hash,updated_at) values(p_grade,extensions.crypt(p_password,extensions.gen_salt('bf')),now())
 on conflict(grade) do update set password_hash=excluded.password_hash,updated_at=now();
 return true;
end; $$;

create or replace function public.student_roster_access(p_grade integer,p_password text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare saved_hash text; students_json jsonb;
begin
 if p_grade not between 1 and 6 then return jsonb_build_object('ok',false,'message','پایه نامعتبر است.'); end if;
 select password_hash into saved_hash from public.school_roster_passwords where grade=p_grade;
 if saved_hash is null or p_password is null or extensions.crypt(p_password,saved_hash)<>saved_hash then return jsonb_build_object('ok',false,'message','رمز عبور درست نیست.'); end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'first_name',s.first_name,'last_name',s.last_name,
 'assessments',coalesce((select jsonb_agg(jsonb_build_object('subject',a.subject,'term',a.term,'descriptive_grade',a.descriptive_grade,'teacher_note',a.teacher_note,'assessment_date',a.assessment_date) order by a.assessment_date desc,a.id desc) from public.school_student_assessments a where a.student_id=s.id),'[]'::jsonb)
 ) order by s.last_name,s.first_name),'[]'::jsonb) into students_json from public.school_students s where s.grade=p_grade;
 return jsonb_build_object('ok',true,'students',students_json);
end; $$;

create or replace function public.student_report_access(p_grade integer,p_first_name text,p_last_name text,p_national_id text,p_password text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare matched_id bigint; report_json jsonb;
begin
 if p_grade not between 1 and 6 or p_password is null then return jsonb_build_object('ok',false,'message','اطلاعات واردشده صحیح نیست.'); end if;
 if nullif(trim(p_national_id),'') is not null then
  select s.id into matched_id from public.school_students s where s.grade=p_grade and s.national_id=trim(p_national_id) limit 1;
 elsif nullif(trim(p_first_name),'') is not null and nullif(trim(p_last_name),'') is not null then
  select s.id into matched_id from public.school_students s where s.grade=p_grade and lower(trim(s.first_name))=lower(trim(p_first_name)) and lower(trim(s.last_name))=lower(trim(p_last_name)) limit 1;
 else return jsonb_build_object('ok',false,'message','اطلاعات واردشده صحیح نیست.'); end if;
 if matched_id is null or not exists(select 1 from public.school_student_report_passwords p where p.student_id=matched_id and extensions.crypt(p_password,p.password_hash)=p.password_hash) then
  return jsonb_build_object('ok',false,'message','اطلاعات واردشده صحیح نیست یا رمز کارنامه هنوز تعیین نشده است.');
 end if;
 select jsonb_build_object('id',s.id,'grade',s.grade,'first_name',s.first_name,'last_name',s.last_name,'father_name',s.father_name,
 'assessments',coalesce((select jsonb_agg(jsonb_build_object('subject',a.subject,'term',a.term,'descriptive_grade',a.descriptive_grade,'teacher_note',a.teacher_note,'assessment_date',a.assessment_date) order by a.assessment_date desc,a.id desc) from public.school_student_assessments a where a.student_id=s.id),'[]'::jsonb)
 ) into report_json from public.school_students s where s.id=matched_id;
 return jsonb_build_object('ok',true,'student',report_json);
end; $$;

revoke all on function public.set_school_roster_password(integer,text) from public,anon;
grant execute on function public.set_school_roster_password(integer,text) to authenticated;
revoke all on function public.student_roster_access(integer,text) from public;
grant execute on function public.student_roster_access(integer,text) to anon,authenticated;
revoke all on function public.student_report_access(integer,text,text,text,text) from public;
grant execute on function public.student_report_access(integer,text,text,text,text) to anon,authenticated;
commit;
