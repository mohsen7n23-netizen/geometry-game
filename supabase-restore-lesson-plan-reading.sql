-- بازیابی دسترسی طرح درس‌های منتشرشده بدون حذف یا تغییر هیچ داده‌ای
-- علت: migration مربوط به teacher permissions دسترسی anon را از school_lesson_plans
-- حذف کرده و policy خواندن عمومی را نیز جایگزین نکرده است.
-- این اسکریپت فقط مجوز خواندن را برمی‌گرداند؛ مجوزهای مدیریت برای کاربران واردشده
-- و policyهای محدودکننده موجود دست‌نخورده می‌مانند.

begin;

grant select on table public.school_lesson_plans to anon, authenticated;

drop policy if exists "public reads lesson plans" on public.school_lesson_plans;
create policy "public reads lesson plans"
on public.school_lesson_plans
for select
to anon, authenticated
using (true);

commit;

-- بررسی تعداد طرح‌های موجود (فقط خواندن):
select grade, plan_type, count(*) as plans_count
from public.school_lesson_plans
group by grade, plan_type
order by grade, plan_type;
