-- افزودن نمره نهایی کمی یا توصیفی مدیر برای آزمون‌ها
-- نمره خودکار و پاسخ‌های دانش‌آموز بدون تغییر باقی می‌مانند.
ALTER TABLE public.school_exam_submissions
  ADD COLUMN IF NOT EXISTS manager_grade_type TEXT,
  ADD COLUMN IF NOT EXISTS manager_score NUMERIC(4,2),
  ADD COLUMN IF NOT EXISTS manager_description TEXT;

COMMENT ON COLUMN public.school_exam_submissions.manager_grade_type IS
'نوع نمره نهایی ثبت‌شده توسط مدیر: numeric یا descriptive';
COMMENT ON COLUMN public.school_exam_submissions.manager_score IS
'نمره عددی نهایی مدیر از ۲۰';
COMMENT ON COLUMN public.school_exam_submissions.manager_description IS
'ارزشیابی توصیفی نهایی مدیر';
