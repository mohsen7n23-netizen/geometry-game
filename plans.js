(function(){
const $=id=>document.getElementById(id),esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const types=[["daily","📘","طرح درس روزانه"],["monthly","🗓️","طرح درس ماهانه"],["yearly","🏫","طرح درس سالانه"]];
const subjects={2:["فارسی","نگارش","ریاضی","علوم تجربی","قرآن","هدیه‌های آسمان","هنر","تربیت بدنی"],6:["فارسی","نگارش","ریاضی","علوم تجربی","مطالعات اجتماعی","قرآن","هدیه‌های آسمان","کار و فناوری","هنر","تربیت بدنی"]};
let plans=[],editing=null;
const typeName=t=>(types.find(x=>x[0]===t)||[])[2]||"طرح درس";
function setup(){
 const grid=document.querySelector("#portalMenu .portalGrid");
 if(grid&&!$("plansMenu")){const b=document.createElement("button");b.id="plansMenu";b.innerHTML='<span class="menu-icon">🧑‍🏫</span>طرح درس‌ها';b.onclick=()=>openSection("plans");const games=grid.querySelector('button[onclick*="games"]');if(games)grid.insertBefore(b,games);else grid.appendChild(b)}
 const teacher=$("teacherData");
 if(teacher&&!$("planAdmin")){const s=document.createElement("section");s.id="planAdmin";s.innerHTML='<hr><h3>📚 مدیریت طرح درس‌ها</h3><p>طرح درس روزانه، ماهانه یا سالانه را برای پایه و درس موردنظر ثبت و منتشر کن.</p><select id="paGrade" class="pa-field"><option value="2">پایه دوم</option><option value="6">پایه ششم</option></select><select id="paType" class="pa-field"><option value="daily">طرح درس روزانه</option><option value="monthly">طرح درس ماهانه</option><option value="yearly">طرح درس سالانه</option></select><select id="paSubject" class="pa-field"></select><input id="paTitle" class="pa-field" placeholder="عنوان طرح درس"><input id="paYear" class="pa-field" placeholder="سال تحصیلی؛ مثال ۱۴۰۵-۱۴۰۶"><input id="paDate" class="pa-field" placeholder="تاریخ یا ماه اجرا (اختیاری)"><textarea id="paContent" class="pa-field" rows="9" placeholder="متن کامل طرح درس را اینجا بنویس..."></textarea><button id="paSave" class="pa-btn">انتشار طرح درس</button> <button id="paCancel" class="pa-btn" style="display:none;background:#64748b">لغو ویرایش</button><p id="paMsg"></p><h4>طرح درس‌های منتشرشده</h4><button class="pa-btn" id="paRefresh">به‌روزرسانی فهرست</button><div id="paList"></div>';teacher.appendChild(s);
 const ready=document.createElement("section");ready.id="planJsonPublisher";ready.innerHTML='<hr><h3>⚡ انتشار مستقیم طرح درس با کد آماده</h3><p>کد JSON طرح درس را وارد کن؛ با زدن دکمه انتشار، مستقیم در بخش دانش‌آموزان پایه انتخاب‌شده ثبت می‌شود.</p><textarea id="paJsonCode" dir="ltr" spellcheck="false" rows="12" class="pa-field" placeholder="{&quot;grade&quot;:2,&quot;plan_type&quot;:&quot;daily&quot;,&quot;subject&quot;:&quot;فارسی&quot;,&quot;title&quot;:&quot;عنوان طرح درس&quot;,&quot;school_year&quot;:&quot;۱۴۰۵&quot;,&quot;plan_date&quot;:&quot;&quot;,&quot;content&quot;:&quot;متن کامل طرح درس&quot;}"></textarea><button type="button" class="pa-btn" id="paJsonPublish">انتشار مستقیم کد آماده</button><p id="paJsonMsg" aria-live="polite"></p>';
 teacher.appendChild(ready);
 $("paJsonPublish").onclick=publishPlanJson;
 $("paGrade").onchange=fillSubjects;$("paSave").onclick=savePlan;$("paCancel").onclick=resetForm;$("paRefresh").onclick=loadAdminPlans;fillSubjects()}
}
async function publishPlanJson(){
 const msg=$("paJsonMsg"),btn=$("paJsonPublish");msg.textContent="";
 if(!db){msg.textContent="اتصال پایگاه داده برقرار نیست.";return}
 let parsed;
 try{parsed=JSON.parse($("paJsonCode").value.trim())}catch(e){msg.textContent="ساختار JSON معتبر نیست؛ کد را کامل و بدون متن اضافه وارد کن.";return}
 const items=Array.isArray(parsed)?parsed:(Array.isArray(parsed.plans)?parsed.plans:[parsed]);
 if(!items.length){msg.textContent="هیچ طرح درسی در کد پیدا نشد.";return}
 const rows=[];
 for(let i=0;i<items.length;i++){
  const p=items[i]||{};
  const grade=Number(p.grade??p.base??2);
  const plan_type=p.plan_type||p.type||"daily";
  const subject=String(p.subject||"فارسی").trim();
  const title=String(p.title||p.name||"").trim();
  const school_year=String(p.school_year||p.year||"۱۴۰۵").trim();
  const plan_date=String(p.plan_date||p.date||"").trim();
  const content=String(p.content||p.text||"").trim();
  if(![2,6].includes(grade)||!["daily","monthly","yearly"].includes(plan_type)||!subject||!title||!content){
   msg.textContent="اطلاعات طرح شماره "+(i+1)+" ناقص یا نامعتبر است. پایه (۲ یا ۶)، نوع طرح، درس، عنوان و content را بررسی کن.";return
  }
  rows.push({grade,plan_type,subject,title,school_year,plan_date,content});
 }
 btn.disabled=true;btn.textContent="در حال انتشار...";
 try{
  const result=await db.from("school_lesson_plans").insert(rows);
  if(result.error)throw result.error;
  msg.textContent="✅ "+rows.length+" طرح درس با موفقیت منتشر شد و در بخش طرح درس‌های دانش‌آموزان قابل مشاهده است.";
  loadAdminPlans();
 }catch(e){msg.textContent="انتشار انجام نشد: "+(e.message||"خطای نامشخص")}
 finally{btn.disabled=false;btn.textContent="انتشار مستقیم کد آماده"}
}
function fillSubjects(){const g=Number($("paGrade").value);$("paSubject").innerHTML=subjects[g].map(x=>'<option>'+esc(x)+'</option>').join("")}
async function savePlan(){
 const msg=$("paMsg");if(typeof db==="undefined"||!db){msg.textContent="اتصال پایگاه داده برقرار نیست.";return}
 const row={grade:Number($("paGrade").value),plan_type:$("paType").value,subject:$("paSubject").value,title:$("paTitle").value.trim(),school_year:$("paYear").value.trim(),plan_date:$("paDate").value.trim(),content:$("paContent").value.trim()};
 if(!row.title||!row.content){msg.textContent="عنوان و متن طرح درس را کامل کن.";return}
 const r=editing?await db.from("school_lesson_plans").update(row).eq("id",editing):await db.from("school_lesson_plans").insert(row);
 if(r.error){msg.textContent="ذخیره انجام نشد. مطمئن شو فایل SQL طرح درس را در Supabase اجرا کرده‌ای. "+r.error.message;return}
 msg.textContent=editing?"ویرایش طرح درس ذخیره شد.":"طرح درس با موفقیت منتشر شد.";resetForm();loadAdminPlans()
}
function resetForm(){editing=null;$("paTitle").value="";$("paYear").value="";$("paDate").value="";$("paContent").value="";$("paSave").textContent="انتشار طرح درس";$("paCancel").style.display="none"}
async function loadAdminPlans(){if(typeof db==="undefined"||!db)return;const box=$("paList");if(!box)return;const r=await db.from("school_lesson_plans").select("*").order("created_at",{ascending:false});if(r.error){box.textContent="دریافت فهرست ناموفق بود؛ SQL را بررسی کن.";return}plans=r.data||[];box.innerHTML=plans.length?plans.map(p=>'<article class="pa-admin-card"><b>پایه '+(p.grade===2?"دوم":"ششم")+' | '+typeName(p.plan_type)+'</b><h4>'+esc(p.subject)+' — '+esc(p.title)+'</h4><small>'+esc(p.school_year||"")+' '+esc(p.plan_date||"")+'</small><p>'+esc(p.content.slice(0,180))+(p.content.length>180?"…":"")+'</p><button class="pa-btn" onclick="editSchoolPlan('+p.id+')">ویرایش</button> <button class="pa-btn" style="background:#b45353" onclick="deleteSchoolPlan('+p.id+')">حذف</button></article>').join(""):"هنوز طرح درسی منتشر نشده است."}
window.editSchoolPlan=id=>{const p=plans.find(x=>String(x.id)===String(id));if(!p)return;editing=p.id;$("paGrade").value=String(p.grade);fillSubjects();$("paType").value=p.plan_type;$("paSubject").value=p.subject;$("paTitle").value=p.title;$("paYear").value=p.school_year||"";$("paDate").value=p.plan_date||"";$("paContent").value=p.content;$("paSave").textContent="ذخیره ویرایش";$("paCancel").style.display="inline-block";$("planAdmin").scrollIntoView({behavior:"smooth"})};
window.deleteSchoolPlan=async id=>{if(!confirm("این طرح درس حذف شود؟"))return;const r=await db.from("school_lesson_plans").delete().eq("id",id);$("paMsg").textContent=r.error?"حذف ناموفق بود.":"طرح درس حذف شد.";loadAdminPlans()};
window.returnToStudentSections=function(){const box=$("portalContent");box.innerHTML="";box.classList.add("hidden");const menu=$("portalMenu");menu?.scrollIntoView({behavior:"smooth",block:"start"})};
async function studentPlans(box){box.innerHTML='<div class="pl-head"><div class="pl-icon">📚</div><h2>طرح درس‌های پایه '+(selectedGrade===6?"ششم":"دوم")+'</h2><p>یکی از دسته‌های طرح درس را انتخاب کن.</p></div><div class="pl-grid">'+types.map(([id,ic,n])=>'<button class="pl-card" onclick="openStudentPlanType(\''+id+'\')"><span>'+ic+'</span><strong>'+n+'</strong><small>مشاهده طرح‌های منتشرشده</small></button>').join("")+'</div>'}
window.openStudentPlanType=async type=>{const box=$("portalContent");box.innerHTML='<button class="backBtn" onclick="returnToStudentSections()">↩ بازگشت به بخش‌های پایه</button><h2>'+typeName(type)+'</h2><div id="studentPlanCards">در حال دریافت طرح درس‌ها...</div>';const r=await db.from("school_lesson_plans").select("id,grade,plan_type,subject,title,school_year,plan_date,content").eq("grade",selectedGrade).eq("plan_type",type).order("created_at",{ascending:false});const target=$("studentPlanCards");if(r.error){target.textContent="دریافت طرح درس‌ها ناموفق بود. اتصال پایگاه داده را بررسی کن.";return}target.innerHTML=r.data.length?'<div class="pl-glass-grid">'+r.data.map(p=>'<button class="pl-glass" onclick="readSchoolPlan('+p.id+')"><span>📄</span><strong>'+esc(p.subject)+' | '+esc(p.title)+'</strong><small>'+esc(p.school_year||"")+' '+esc(p.plan_date||"")+'</small></button>').join("")+'</div>':"هنوز طرح درسی در این دسته منتشر نشده است.";scrollToPortalSection()};
window.readSchoolPlan=async id=>{const box=$("portalContent"),r=await db.from("school_lesson_plans").select("*").eq("id",id).single();if(r.error){alert("طرح درس باز نشد.");return}const p=r.data;box.innerHTML='<button class="backBtn pl-screen-only" onclick="openStudentPlanType(\''+p.plan_type+'\')">↩ بازگشت به فهرست</button><button type="button" class="pa-btn pl-screen-only" onclick="window.print()">🖨️ چاپ طرح درس</button><article class="pl-sheet"><div class="pl-head"><div class="pl-icon">📘</div><h2>'+esc(p.title)+'</h2><p>پایه '+(p.grade===2?"دوم":"ششم")+' | '+esc(p.subject)+' | '+typeName(p.plan_type)+'</p><small>'+esc(p.school_year||"")+' '+esc(p.plan_date||"")+'</small></div><div class="pl-content">'+esc(p.content).replace(/\n/g,"<br>")+'</div></article>';scrollToPortalSection()};
const original=window.openSection;if(original)window.openSection=function(which){if(which==="plans"){const box=$("portalContent");box.classList.remove("hidden");studentPlans(box);scrollToPortalSection()}else original(which)};
const login=window.teacherLogin;if(login)window.teacherLogin=async function(){await login();if(!$("teacherData").classList.contains("hidden"))loadAdminPlans()};
const style=document.createElement("style");style.textContent=`.pa-field{display:block;width:96%;box-sizing:border-box;padding:11px;margin:9px 0;border:1px solid #cbd8e8;border-radius:10px;font:inherit}.pa-btn{font:inherit;border:0;border-radius:10px;padding:10px 15px;background:#2877bd;color:white;margin:5px}.pa-admin-card{background:#f5f9ff;border:1px solid #d8e6f5;border-radius:13px;padding:13px;margin:10px 0}.pl-head{text-align:center;color:#214b7c}.pl-icon{font-size:42px}.pl-grid,.pl-glass-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px;margin:18px 0}.pl-card{background:linear-gradient(145deg,#ffffffd9,#eaf4ffd9);color:#23436b;border:1px solid #ffffffc9;border-radius:19px;min-height:115px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;box-shadow:0 8px 22px #244a7718;backdrop-filter:blur(12px)}.pl-card span{font-size:31px}.pl-card small,.pl-glass small{font-size:12px;color:#64748b}.pl-glass{background:linear-gradient(135deg,#ffffffb8,#dceeff9c);border:1px solid #ffffffd9;border-radius:16px;min-height:100px;padding:14px;color:#21436a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;box-shadow:0 8px 24px #244a7720;backdrop-filter:blur(14px)}.pl-glass span{font-size:26px}.pl-glass strong{text-align:center}.pl-sheet{background:linear-gradient(145deg,#ffffffed,#eff7ffed);border:1px solid #ffffff;border-radius:19px;padding:17px;box-shadow:0 10px 26px #244a7718}.pl-content{line-height:2.2;white-space:normal;margin-top:18px;font-size:19px;overflow-wrap:anywhere}@media print{@page{size:A4;margin:15mm}html,body{background:#fff!important;margin:0!important;padding:0!important}body *{visibility:hidden!important}.pl-sheet,.pl-sheet *{visibility:visible!important}.pl-sheet{position:absolute!important;left:0!important;top:0!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#fff!important;color:#000!important;break-inside:auto}.pl-screen-only,.pl-print-btn{display:none!important}.pl-content{font-size:14pt!important;line-height:2!important;color:#000!important}.pl-sheet h2,.pl-sheet p,.pl-sheet small{color:#000!important}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;
window.setupPlanAdmin=setup;
document.head.appendChild(style);if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup);else setup();
})();