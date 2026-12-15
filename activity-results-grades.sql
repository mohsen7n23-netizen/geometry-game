-- دسته‌بندی نتایج بازی و آزمون به تفکیک پایه برای پنل مدیریت
-- سوابق قدیمی بازی‌ها بدون پایه باقی می‌مانند؛ پایه آن‌ها حدس زده نمی‌شود.
BEGIN;

ALTER TABLE public.geometry_results
  ADD COLUMN IF NOT EXISTS grade smallint;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'geometry_results_grade_check'
      AND conrelid = 'public.geometry_results'::regclass
  ) THEN
    ALTER TABLE public.geometry_results
      ADD CONSTRAINT geometry_results_grade_check
      CHECK (grade IS NULL OR grade BETWEEN 1 AND 6) NOT VALID;
  END IF;
END $$;

ALTER TABLE public.geometry_results
  VALIDATE CONSTRAINT geometry_results_grade_check;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.geometry_results TO authenticated;

DROP POLICY IF EXISTS "admin manages geometry results" ON public.geometry_results;
CREATE POLICY "admin manages geometry results"
ON public.geometry_results
FOR ALL TO authenticated
USING (COALESCE(auth.jwt()->'app_metadata'->>'role','') = 'admin')
WITH CHECK (COALESCE(auth.jwt()->'app_metadata'->>'role','') = 'admin');

ALTER TABLE public.school_exam_submissions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, UPDATE, DELETE ON public.school_exam_submissions TO authenticated;

DROP POLICY IF EXISTS "admin manages exam submissions" ON public.school_exam_submissions;
CREATE POLICY "admin manages exam submissions"
ON public.school_exam_submissions
FOR ALL TO authenticated
USING (COALESCE(auth.jwt()->'app_metadata'->>'role','') = 'admin')
WITH CHECK (COALESCE(auth.jwt()->'app_metadata'->>'role','') = 'admin');

COMMIT;