create table if not exists public.school_grade_report_settings (
 grade integer primary key check (grade between 1 and 6),
 teacher_name text not null default '',
 signature_data_url text,
 updated_at timestamptz not null default now()
);
alter table public.school_grade_report_settings enable row level security;
drop policy if exists "grade report settings readable by all" on public.school_grade_report_settings;
create policy "grade report settings readable by all" on public.school_grade_report_settings for select to anon, authenticated using (true);
drop policy if exists "grade report settings writable by school admin" on public.school_grade_report_settings;
create policy "grade report settings writable by school admin" on public.school_grade_report_settings for all to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
insert into public.school_grade_report_settings (grade,teacher_name) values (1,''),(2,'محسن آرامش'),(3,''),(4,''),(5,''),(6,'محسن آرامش') on conflict (grade) do nothing;
