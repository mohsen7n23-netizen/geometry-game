-- افزودن امکان ذخیره تصحیح دستی پاسخ‌های آزمون توسط مدیر
-- این تغییر پاسخ‌های اصلی دانش‌آموز را حفظ می‌کند و فقط نتیجه تصحیح مدیر را جداگانه ذخیره می‌کند.

ALTER TABLE public.school_exam_submissions
ADD COLUMN IF NOT EXISTS manual_grading JSONB;

COMMENT ON COLUMN public.school_exam_submissions.manual_grading IS
'آرایه‌ای از مقادیر true/false برای نتیجه تصحیح دستی هر سؤال توسط مدیر؛ پاسخ‌های اصلی در answers باقی می‌مانند.';
