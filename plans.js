(function(){
const $=id=>document.getElementById(id),esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const types=[["daily","📘","طرح درس روزانه"],["monthly","🗓️","طرح درس ماهانه"],["yearly","🏫","طرح درس سالانه"]];
const commonSubjects=["فارسی","نگارش","ریاضی","علوم تجربی","مطالعات اجتماعی","قرآن","هدیه‌های آسمان","هنر","تربیت بدنی","سایر کتاب‌ها"];const subjects={1:["فارسی","نگارش","ریاضی","علوم تجربی","قرآن","هنر","تربیت بدنی","سایر کتاب‌ها"],2:["فارسی","نگارش","ریاضی","علوم تجربی","قرآن","هدیه‌های آسمان","هنر","تربیت بدنی","سایر کتاب‌ها"],3:commonSubjects,4:commonSubjects,5:commonSubjects,6:["فارسی","نگارش","ریاضی","علوم تجربی","مطالعات اجتماعی","قرآن","هدیه‌های آسمان","کار و فناوری","هنر","تربیت بدنی","سایر کتاب‌ها"]};
let plans=[],editing=null;
 const PLAN_ACCESS_KEY="school_plan_access_v1";
 const DEFAULT_PLAN_PASSWORD_HASH="e04a9ecbe62152810b0b59e179ff3de5ef03003de4ba52b6dd466cf083640257";
 let activePlanPasswordHash=DEFAULT_PLAN_PASSWORD_HASH;
 async function loadPlanPasswordHash(){if(!db)return;try{const r=await db.from("school_app_settings").select("setting_value").eq("setting_key","lesson_plan_password_hash").maybeSingle();if(!r.error&&r.data?.setting_value)activePlanPasswordHash=String(r.data.setting_value)}catch(e){console.warn("Plan password setting could not be loaded",e)}}
 const hasPlanAccess=()=>sessionStorage.getItem(PLAN_ACCESS_KEY)==="1";
 async function checkPlanPassword(value){
  await loadPlanPasswordHash();
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(String(value||"")));
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("")===activePlanPasswordHash;
 }
 function planPasswordCard(box,role){
  box.innerHTML='<div class="pl-lock-card" dir="rtl"><div style="font-size:38px">🔐</div><h2>ورود به بخش طرح درس‌ها</h2><p>برای مشاهده طرح درس‌ها، رمز عبور را وارد کنید.</p><input id="planAccessPassword" type="password" inputmode="numeric" autocomplete="current-password" placeholder="رمز عبور"><button type="button" id="planAccessSubmit">ورود به طرح درس‌ها</button><p id="planAccessMessage" role="status"></p></div>';
  const input=box.querySelector("#planAccessPassword"),btn=box.querySelector("#planAccessSubmit"),msg=box.querySelector("#planAccessMessage");
  const unlock=async()=>{btn.disabled=true;msg.textContent="در حال بررسی رمز...";try{if(await checkPlanPassword(input.value)){sessionStorage.setItem(PLAN_ACCESS_KEY,"1");if(role==="student")studentPlans(box);else revealTeacherPlanAdmin()}else msg.textContent="رمز عبور اشتباه است. دوباره تلاش کنید."}catch(e){msg.textContent="بررسی رمز انجام نشد؛ مرورگر را به‌روز کنید."}finally{btn.disabled=false}};
  btn.addEventListener("click",unlock);input.addEventListener("keydown",e=>{if(e.key==="Enter")unlock()});
 }
 function revealTeacherPlanAdmin(){
  const gate=$("teacherPlanGate"),admin=$("planAdmin"),publisher=$("planJsonPublisher"),passBox=$("planPasswordManager");
  if(gate)gate.style.display="none";if(admin)admin.style.display="";if(publisher)publisher.style.display="";if(passBox)passBox.style.display="";
  loadAdminPlans();
 }
 function clearPlanAccess(){sessionStorage.removeItem(PLAN_ACCESS_KEY)}

const typeName=t=>(types.find(x=>x[0]===t)||[])[2]||"طرح درس";
function setup(){
 const grid=document.querySelector("#portalMenu .portalGrid");
 if(grid&&!$("plansMenu")){const b=document.createElement("button");b.id="plansMenu";b.innerHTML='<span class="menu-icon">🧑‍🏫</span>طرح درس‌ها';b.onclick=()=>openSection("plans");const games=grid.querySelector('button[onclick*="games"]');if(games)grid.insertBefore(b,games);else grid.appendChild(b)}
 const teacher=$("teacherData");
 if(teacher&&!$("planAdmin")){const s=document.createElement("section");s.id="planAdmin";s.innerHTML='<hr><h3>📚 مدیریت طرح درس‌ها</h3><p>طرح درس روزانه، ماهانه یا سالانه را برای پایه و درس موردنظر ثبت و منتشر کن.</p><select id="paGrade" class="pa-field"><option value="1">پایه اول</option><option value="2">پایه دوم</option><option value="3">پایه سوم</option><option value="4">پایه چهارم</option><option value="5">پایه پنجم</option><option value="6">پایه ششم</option></select><select id="paType" class="pa-field"><option value="daily">طرح درس روزانه</option><option value="monthly">طرح درس ماهانه</option><option value="yearly">طرح درس سالانه</option></select><select id="paSubject" class="pa-field"></select><input id="paTitle" class="pa-field" placeholder="عنوان طرح درس"><input id="paYear" class="pa-field" placeholder="سال تحصیلی؛ مثال ۱۴۰۵-۱۴۰۶"><input id="paDate" class="pa-field" placeholder="تاریخ یا ماه اجرا (اختیاری)"><textarea id="paContent" class="pa-field" rows="9" placeholder="متن کامل طرح درس را اینجا بنویس..."></textarea><button id="paSave" class="pa-btn">انتشار طرح درس</button> <button id="paCancel" class="pa-btn" style="display:none;background:#64748b">لغو ویرایش</button><p id="paMsg"></p><h4>طرح درس‌های منتشرشده</h4><button class="pa-btn" id="paRefresh">به‌روزرسانی فهرست</button><div id="paList"></div>';teacher.appendChild(s);
 const ready=document.createElement("section");ready.id="planJsonPublisher";ready.innerHTML='<hr><h3>⚡ انتشار مستقیم طرح درس با کد آماده</h3><p>کد JSON طرح درس را وارد کن؛ با زدن دکمه انتشار، مستقیم در بخش دانش‌آموزان پایه انتخاب‌شده ثبت می‌شود.</p><textarea id="paJsonCode" dir="ltr" spellcheck="false" rows="12" class="pa-field" placeholder="{&quot;grade&quot;:2,&quot;plan_type&quot;:&quot;daily&quot;,&quot;subject&quot;:&quot;فارسی&quot;,&quot;title&quot;:&quot;عنوان طرح درس&quot;,&quot;school_year&quot;:&quot;۱۴۰۵&quot;,&quot;plan_date&quot;:&quot;&quot;,&quot;content&quot;:&quot;متن کامل طرح درس&quot;}"></textarea><button type="button" class="pa-btn" id="paJsonPublish">انتشار مستقیم کد آماده</button><p id="paJsonMsg" aria-live="polite"></p>';
 teacher.appendChild(ready);
 const passBox=document.createElement("section");passBox.id="planPasswordManager";passBox.innerHTML='<hr><h3>🔑 تغییر رمز ورود به طرح درس‌ها</h3><p>رمز فعلی را می‌توانی با رمز جدید جایگزین کنی. این رمز فقط برای ورود دانش‌آموزان به بخش طرح درس‌هاست.</p><input id="newPlanPassword" class="pa-field" type="password" autocomplete="new-password" placeholder="رمز جدید (حداقل ۴ نویسه)"><input id="confirmPlanPassword" class="pa-field" type="password" autocomplete="new-password" placeholder="تکرار رمز جدید"><button type="button" class="pa-btn" id="savePlanPassword">ثبت رمز جدید</button><p id="planPasswordSaveMsg" role="status"></p>';
 teacher.appendChild(passBox);
 passBox.style.display="";
 $("savePlanPassword").onclick=savePlanPassword;
 $("paJsonPublish").onclick=publishPlanJson;
 $("paGrade").onchange=fillSubjects;$("paSave").onclick=savePlan;$("paCancel").onclick=resetForm;$("paRefresh").onclick=loadAdminPlans;fillSubjects();
 // Teacher publishing and management are available directly after teacher login.
 // The shared password is enforced only in the student-facing lesson-plan area.
 $("planAdmin").style.display="";
 $("planJsonPublisher").style.display="";
 loadAdminPlans();
 }
}
async function savePlanPassword(){
 const msg=$("planPasswordSaveMsg"),btn=$("savePlanPassword"),value=$("newPlanPassword").value,confirmValue=$("confirmPlanPassword").value;
 if(value.length<4){msg.textContent="رمز جدید باید حداقل ۴ نویسه داشته باشد.";return}
 if(value!==confirmValue){msg.textContent="تکرار رمز با رمز جدید یکسان نیست.";return}
 if(!db){msg.textContent="اتصال پایگاه داده برقرار نیست.";return}
 btn.disabled=true;msg.textContent="در حال ذخیره رمز جدید...";
 try{
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));
  const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
  const {error}=await db.from("school_app_settings").upsert({setting_key:"lesson_plan_password_hash",setting_value:hash,updated_at:new Date().toISOString()},{onConflict:"setting_key"});
  if(error)throw error;
  activePlanPasswordHash=hash;clearPlanAccess();$("newPlanPassword").value="";$("confirmPlanPassword").value="";
  msg.textContent="✅ رمز جدید ذخیره شد. برای ورود بعدی باید از رمز جدید استفاده شود.";
 }catch(e){msg.textContent="ذخیره رمز انجام نشد: "+(e.message||"خطای نامشخص")+"؛ SQL تنظیمات را اجرا کن و دوباره تلاش کن."}
 finally{btn.disabled=false}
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
  if(!(grade>=1&&grade<=6)||!["daily","monthly","yearly"].includes(plan_type)||!subject||!title||!content){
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
function fillSubjects(){const g=Number($("paGrade").value);$("paSubject").innerHTML=(subjects[g]||commonSubjects).map(x=>'<option>'+esc(x)+'</option>').join("")}
async function savePlan(){
 const msg=$("paMsg");if(typeof db==="undefined"||!db){msg.textContent="اتصال پایگاه داده برقرار نیست.";return}
 const row={grade:Number($("paGrade").value),plan_type:$("paType").value,subject:$("paSubject").value,title:$("paTitle").value.trim(),school_year:$("paYear").value.trim(),plan_date:$("paDate").value.trim(),content:$("paContent").value.trim()};
 if(!row.title||!row.content){msg.textContent="عنوان و متن طرح درس را کامل کن.";return}
 const r=editing?await db.from("school_lesson_plans").update(row).eq("id",editing):await db.from("school_lesson_plans").insert(row);
 if(r.error){msg.textContent="ذخیره انجام نشد. "+r.error.message;return}
 msg.textContent=editing?"ویرایش طرح درس ذخیره شد.":"طرح درس با موفقیت منتشر شد.";resetForm();await loadAdminPlans()
}
function resetForm(){editing=null;$("paTitle").value="";$("paYear").value="";$("paDate").value="";$("paContent").value="";$("paSave").textContent="انتشار طرح درس";$("paCancel").style.display="none"}
async function loadAdminPlans(){
 if(typeof db==="undefined"||!db)return;
 const box=$("paList");if(!box)return;
 box.textContent="در حال دریافت همه طرح درس‌های منتشرشده...";
 const r=await db.from("school_lesson_plans").select("*");
 if(r.error){box.textContent="دریافت فهرست ناموفق بود: "+(r.error.message||"خطای نامشخص");return}
 plans=(r.data||[]).slice().sort((a,b)=>{
  const da=a.created_at?new Date(a.created_at).getTime():Number(a.id)||0;
  const dbb=b.created_at?new Date(b.created_at).getTime():Number(b.id)||0;
  return da-dbb;
 });
 if(!plans.length){box.textContent="هنوز طرح درسی منتشر نشده است.";return}
 const grades=[1,2,3,4,5,6].map(id=>({id,label:"پایه "+["اول","دوم","سوم","چهارم","پنجم","ششم"][id-1]}));
 const typeOrder=["daily","monthly","yearly"];
 const renderCard=p=>'<article class="pa-admin-card"><h4>'+esc(p.title||"بدون عنوان")+'</h4><small>'+esc(p.school_year||"")+' '+esc(p.plan_date||"")+'</small><p>'+esc(String(p.content||"").slice(0,180))+(String(p.content||"").length>180?"…":"")+'</p><button class="pa-btn" onclick="editSchoolPlan('+Number(p.id)+')">ویرایش</button> <button class="pa-btn" style="background:#b45353" onclick="deleteSchoolPlan('+Number(p.id)+')">حذف</button></article>';
 box.innerHTML='<p class="muted">تعداد کل طرح‌های منتشرشده: '+plans.length+'</p>'+grades.map(g=>{
  const gradeRows=plans.filter(p=>Number(p.grade)===g.id);
  if(!gradeRows.length)return "";
  const subjects=[...new Set(gradeRows.map(p=>String(p.subject||"سایر کتاب‌ها")))].sort((a,b)=>a.localeCompare(b,"fa"));
  return '<details class="pa-grade-folder" style="border:1px solid #cbdcf0;border-radius:14px;padding:10px;margin:12px 0;background:#f7fbff"><summary style="cursor:pointer;font-weight:bold;color:#214b7c;padding:8px">📁 '+g.label+' <small>('+gradeRows.length+' طرح درس)</small></summary>'+subjects.map(subject=>{
   const subjectRows=gradeRows.filter(p=>String(p.subject||"سایر کتاب‌ها")===subject);
   return '<details class="pa-subject-folder" style="border:1px solid #dce7f5;border-radius:12px;padding:9px;margin:10px 4px;background:#fff"><summary style="cursor:pointer;font-weight:bold;padding:7px">📚 '+esc(subject)+' <small>('+subjectRows.length+')</small></summary>'+typeOrder.map(type=>{
    const rows=subjectRows.filter(p=>(p.plan_type||"daily")===type);
    if(!rows.length)return "";
    return '<details class="pa-type-folder" style="border:1px solid #e3eaf3;border-radius:10px;padding:8px;margin:8px 4px;background:#f8fbff"><summary style="cursor:pointer;padding:6px;font-weight:bold">'+(types.find(t=>t[0]===type)?.[1]||"📄")+' '+typeName(type)+' <small>('+rows.length+')</small></summary>'+rows.map(renderCard).join("")+'</details>';
   }).join("")+'</details>';
  }).join("")+'</details>';
 }).join("")+plans.filter(p=>![2,6].includes(Number(p.grade))).map(p=>'<details style="border:1px solid #cbdcf0;border-radius:12px;padding:10px;margin:10px 0"><summary>📁 پایه '+esc(p.grade??"نامشخص")+' | 📚 '+esc(p.subject||"سایر کتاب‌ها")+' | '+typeName(p.plan_type)+'</summary>'+renderCard(p)+'</details>').join("");
}
window.editSchoolPlan=id=>{const p=plans.find(x=>String(x.id)===String(id));if(!p)return;editing=p.id;$("paGrade").value=String(p.grade);fillSubjects();$("paType").value=p.plan_type;$("paSubject").value=p.subject;$("paTitle").value=p.title;$("paYear").value=p.school_year||"";$("paDate").value=p.plan_date||"";$("paContent").value=p.content;$("paSave").textContent="ذخیره ویرایش";$("paCancel").style.display="inline-block";$("planAdmin").scrollIntoView({behavior:"smooth"})};
window.deleteSchoolPlan=async id=>{if(!confirm("این طرح درس حذف شود؟"))return;const r=await db.from("school_lesson_plans").delete().eq("id",id);$("paMsg").textContent=r.error?"حذف ناموفق بود.":"طرح درس حذف شد.";loadAdminPlans()};
window.returnToStudentSections=function(){clearPlanAccess();const box=$("portalContent");box.innerHTML="";box.classList.add("hidden");const menu=$("portalMenu");menu?.scrollIntoView({behavior:"smooth",block:"start"})};
let studentPlanCache={daily:[],monthly:[],yearly:[]},studentPlanCurrentType="daily",studentPlanCurrentSubject="";
let studentPlanView="types";
window.backStudentPage=function(){const box=$("portalContent");if(!box||box.classList.contains("hidden")||!hasPlanAccess())return false;if(studentPlanView==="detail"){openStudentPlanSubject(studentPlanCurrentType,encodeURIComponent(studentPlanCurrentSubject));return true}if(studentPlanView==="lessons"){showStudentPlanSubjects(studentPlanCurrentType);return true}if(studentPlanView==="subjects"){studentPlans(box);return true}return false};
function normalizeStudentPlanType(value){
 const v=String(value??"").trim().toLowerCase();
 if(["monthly","month","ماهانه","طرح درس ماهانه"].includes(v))return "monthly";
 if(["yearly","annual","year","سالانه","طرح درس سالانه"].includes(v))return "yearly";
 return "daily";
}
async function studentPlans(box){
 studentPlanView="types";
 box.innerHTML='<button type="button" class="backBtn" onclick="returnToStudentSections()">⬅ بازگشت</button><div class="pl-head"><div class="pl-icon">📚</div><h2>طرح درس‌های پایه '+(selectedGrade===6?"ششم":"دوم")+'</h2><p>طرح‌های منتشرشده در سه دسته روزانه، ماهانه و سالانه مرتب شده‌اند.</p></div><div id="studentPlanTypeGrid" class="pl-grid">در حال دریافت همه طرح درس‌های منتشرشده...</div>';
 const target=$("studentPlanTypeGrid");
 if(!db){target.textContent="اتصال پایگاه داده برقرار نیست.";return}
 const r=await db.from("school_lesson_plans").select("id,grade,plan_type,subject,title,school_year,plan_date,content,created_at").eq("grade",selectedGrade).order("created_at",{ascending:false});
 if(r.error){target.textContent="دریافت طرح درس‌ها ناموفق بود: "+(r.error.message||"خطای نامشخص");return}
 studentPlanCache={daily:[],monthly:[],yearly:[]};
 (r.data||[]).forEach(p=>studentPlanCache[normalizeStudentPlanType(p.plan_type)].push(p));
 target.innerHTML=types.map(([id,ic,n])=>'<button class="pl-card" onclick="openStudentPlanType(\''+id+'\')"><span>'+ic+'</span><strong>'+n+'</strong><small>'+studentPlanCache[id].length+' طرح درس منتشرشده</small></button>').join("");
}
window.openStudentPlanType=async type=>{
 if(!["daily","monthly","yearly"].includes(type))return;
 studentPlanView="subjects";
 const box=$("portalContent");
 box.innerHTML='<button class="backBtn" onclick="returnToStudentSections()">⬅ بازگشت</button><button class="backBtn" onclick="studentPlans(document.getElementById(\'portalContent\'))">⬅ بازگشت</button><h2>'+typeName(type)+'</h2><div id="studentPlanCards"></div>';
 const target=$("studentPlanCards");
 const rows=studentPlanCache[type]||[];
 if(!rows.length){target.textContent="هنوز طرح درسی در این دسته منتشر نشده است.";scrollToPortalSection();return}
 window.showStudentPlanSubjects(type);
 scrollToPortalSection()
};
window.showStudentPlanSubjects=function(type){studentPlanView="subjects";studentPlanCurrentType=type;studentPlanCurrentSubject="";
 const target=$("studentPlanCards");if(!target)return;
 const rows=studentPlanCache[type]||[];
 const grouped={};
 rows.forEach(p=>{const subject=String(p.subject||"سایر درس‌ها");(grouped[subject]||(grouped[subject]=[])).push(p)});
 const names=Object.keys(grouped).sort((a,b)=>a.localeCompare(b,"fa"));
 target.innerHTML='<button type="button" class="backBtn" onclick="returnToStudentSections()">⬅ بازگشت</button><p class="pl-subject-intro">ابتدا درس موردنظر را انتخاب کن تا فقط طرح درس‌های همان درس نمایش داده شود.</p><div class="pl-glass-grid">'+names.map(subject=>'<button class="pl-glass pl-subject-card" onclick="openStudentPlanSubject(\''+type+'\',\''+encodeURIComponent(subject)+'\')"><span>📚</span><strong>طرح درس‌های '+esc(subject)+'</strong><small>'+grouped[subject].length+' طرح درس منتشرشده</small></button>').join("")+'</div>';
};
window.openStudentPlanSubject=function(type,encodedSubject){studentPlanView="lessons";studentPlanCurrentType=type;studentPlanCurrentSubject=decodeURIComponent(encodedSubject);
 const subject=decodeURIComponent(encodedSubject),target=$("studentPlanCards");
 const rows=(studentPlanCache[type]||[]).filter(p=>String(p.subject||"سایر درس‌ها")===subject).slice().sort((a,b)=>{
  const lessonNo=p=>{
   const title=String(p.title||"").toLocaleLowerCase("fa")
    .replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[ي]/g,"ی").replace(/[ك]/g,"ک");
   const explicit=title.match(/(?:درس|جلسه|شماره)\s*[:：-]?\s*(\d+)/);
   if(explicit)return Number(explicit[1]);
   const ordinals={"اول":1,"یکم":1,"دوم":2,"سوم":3,"چهارم":4,"پنجم":5,"ششم":6,"هفتم":7,"هشتم":8,"نهم":9,"دهم":10,"یازدهم":11,"دوازدهم":12,"سیزدهم":13,"چهاردهم":14,"پانزدهم":15,"شانزدهم":16,"هفدهم":17,"هجدهم":18,"نوزدهم":19,"بیستم":20};
   const word=title.match(/(?:درس|جلسه)\s*(اول|یکم|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم|یازدهم|دوازدهم|سیزدهم|چهاردهم|پانزدهم|شانزدهم|هفدهم|هجدهم|نوزدهم|بیستم)/);
   if(word)return ordinals[word[1]];
   const any=title.match(/(?:^|\D)(\d+)(?:\D|$)/);
   return any?Number(any[1]):Number.MAX_SAFE_INTEGER;
  };
  const na=lessonNo(a),nb=lessonNo(b);if(na!==nb)return na-nb;
  return String(a.title||"").localeCompare(String(b.title||""),"fa");
 });;
 if(!target)return;
 target.innerHTML='<button class="backBtn" onclick="showStudentPlanSubjects(\''+type+'\')">⬅ بازگشت</button><h3 class="pl-subject-title">📚 طرح درس‌های '+esc(subject)+'</h3><div class="pl-glass-grid">'+rows.map(p=>'<button class="pl-glass" onclick="readSchoolPlan('+p.id+')"><span>📄</span><strong>'+esc(p.title)+'</strong><small>'+esc(p.school_year||"")+' '+esc(p.plan_date||"")+'</small></button>').join("")+'</div>';
 scrollToPortalSection()
};
function renderPlanContent(raw){
 const lines=String(raw||"").split(String.fromCharCode(10)),out=[];let i=0;
 while(i<lines.length){
  const line=lines[i].trim();if(!line){i++;continue}
  if(line.startsWith("|")){const rows=[];while(i<lines.length&&lines[i].trim().startsWith("|")){const cells=lines[i].trim().replace(/^\\|/,"").replace(/\\|$/,"").split("|").map(x=>x.trim());if(!cells.every(x=>x.replace(/-/g,"").replace(/:/g,"").trim()===""))rows.push(cells);i++}if(rows.length){const head=rows[0],body=rows.slice(1);out.push('<div class="pl-table-wrap"><table class="pl-table"><thead><tr>'+head.map(cell=>'<th scope="col">'+esc(cell)+'</th>').join("")+'</tr></thead><tbody>'+body.map(row=>'<tr>'+head.map((_,col)=>'<td>'+esc(row[col]||"")+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>')}continue}
  if(line.startsWith("## ")){out.push('<h3 class="pl-section-title">'+esc(line.slice(3))+'</h3>');i++;continue}
  if(line.startsWith("# ")){out.push('<h2 class="pl-section-heading">'+esc(line.slice(2))+'</h2>');i++;continue}
  if(line.startsWith("- ")){const items=[];while(i<lines.length&&lines[i].trim().startsWith("- ")){items.push('<li>'+esc(lines[i].trim().slice(2))+'</li>');i++}out.push('<ul class="pl-list">'+items.join("")+'</ul>');continue}
  out.push('<p class="pl-paragraph">'+esc(line)+'</p>');i++
 }return out.join("");
}
window.loadPlanPdfLibrary=async function(){
 if(window.html2canvas&&window.jspdf?.jsPDF)return {html2canvas:window.html2canvas,jsPDF:window.jspdf.jsPDF};
 if(window._planPdfLibPromise)return window._planPdfLibPromise;
 window._planPdfLibPromise=(async()=>{
  const load=(src,test)=>new Promise((resolve,reject)=>{
   if(test()){resolve();return}
   const script=document.createElement("script");script.src=src;script.async=true;
   script.onload=()=>test()?resolve():reject(new Error("کتابخانه PDF به‌درستی بارگذاری نشد."));
   script.onerror=()=>reject(new Error("بارگذاری ابزار PDF ناموفق بود؛ اینترنت را بررسی کن."));
   document.head.appendChild(script);
  });
  await load("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",()=>!!window.html2canvas);
  await load("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",()=>!!window.jspdf?.jsPDF);
  return {html2canvas:window.html2canvas,jsPDF:window.jspdf.jsPDF};
 })();
 return window._planPdfLibPromise;
};
window.downloadPlanPdf=async function(){
 const sheet=document.querySelector("#portalContent .pl-sheet");
 const button=document.getElementById("plPdfButton"),status=document.getElementById("plPdfStatus");
 if(!sheet){alert("ابتدا طرح درس را باز کن.");return}
 if(button){button.disabled=true;button.textContent="⏳ در حال ساخت فایل..."}
 if(status)status.textContent="در حال آماده‌سازی نسخه PDF؛ لطفاً صفحه را نبند.";
 try{
  const libs=await window.loadPlanPdfLibrary();
  const title=(sheet.querySelector(".pl-doc-title h2")?.innerText||"طرح-درس").trim().replace(/[\\/:*?"<>|]/g,"-").replace(/\\s+/g,"-").slice(0,65)||"tarh-dars";
  // برای جا شدن جدول‌ها، خود برگه هنگام ساخت PDF موقتاً به عرض A4 افقی باز می‌شود.
  const oldWidth=sheet.style.width,oldMaxWidth=sheet.style.maxWidth;
  sheet.style.width="277mm";sheet.style.maxWidth="none";
  const canvas=await libs.html2canvas(sheet,{scale:1.6,useCORS:true,backgroundColor:"#ffffff",logging:false,windowWidth:Math.max(sheet.scrollWidth,1046),scrollX:0,scrollY:0});
  sheet.style.width=oldWidth;sheet.style.maxWidth=oldMaxWidth;
  if(!canvas||canvas.width<300||canvas.height<300)throw new Error("تصویر صفحه برای ساخت PDF کامل نیست.");
  const pdf=new libs.jsPDF({orientation:"landscape",unit:"mm",format:"a4",compress:true});
  const pageW=277,pageH=190,pxPerMm=canvas.width/pageW,chunkH=Math.floor(pageH*pxPerMm);
  // صفحه‌بندی هوشمند: تا حد امکان شکست صفحه را بین بندها و ردیف‌های جدول قرار بده.
  const sheetRect=sheet.getBoundingClientRect();
  const scaleY=canvas.height/Math.max(sheet.scrollHeight,sheetRect.height,1);
  const breaks=new Set([0,canvas.height]);
  const addBreak=el=>{
   const r=el.getBoundingClientRect();
   const top=Math.max(0,Math.round((r.top-sheetRect.top+sheet.scrollTop)*scaleY));
   const bottom=Math.min(canvas.height,Math.round((r.bottom-sheetRect.top+sheet.scrollTop)*scaleY));
   if(top>0&&top<canvas.height)breaks.add(top);
   if(bottom>0&&bottom<canvas.height)breaks.add(bottom);
  };
  sheet.querySelectorAll(".pl-content > *").forEach(el=>{
   addBreak(el);
   if(el.matches(".pl-table-wrap"))el.querySelectorAll("thead tr,tbody tr,tfoot tr").forEach(addBreak);
  });
  const breakPoints=[...breaks].sort((a,b)=>a-b);
  let y=0,page=0;
  while(y<canvas.height){
   const target=Math.min(y+chunkH,canvas.height);
   let end=target;
   if(target<canvas.height){
    const minEnd=y+Math.floor(chunkH*0.72);
    const safe=breakPoints.filter(v=>v>y+20&&v<=target&&v>=minEnd);
    if(safe.length)end=safe[safe.length-1];
   }
   if(end<=y)end=target;
   const h=end-y;
   const part=document.createElement("canvas");part.width=canvas.width;part.height=h;
   const ctx=part.getContext("2d");ctx.fillStyle="#ffffff";ctx.fillRect(0,0,part.width,part.height);
   ctx.drawImage(canvas,0,y,canvas.width,h,0,0,canvas.width,h);
   const image=part.toDataURL("image/jpeg",0.94);
   if(page>0)pdf.addPage("a4","landscape");
   // حاشیه ثابت ۱۰ میلی‌متر در هر صفحه؛ محتوای صفحه دوم هم به لبه نمی‌چسبد.
   pdf.addImage(image,"JPEG",10,10,pageW,h/pxPerMm,undefined,"FAST");
   y=end;page++;
   part.width=1;part.height=1;
  }
  const blob=pdf.output("blob");
  if(!blob||blob.size<2000)throw new Error("فایل PDF خروجی ناقص است و ذخیره نشد.");
  const head=new Uint8Array(await blob.slice(0,5).arrayBuffer());
  if(String.fromCharCode(...head)!=="%PDF-")throw new Error("ساختار فایل PDF معتبر نیست.");
  const fileName=title+".pdf";
  if(window.AndroidReportBridge&&typeof window.AndroidReportBridge.saveBase64File==="function"){
   const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error("خواندن فایل PDF ناموفق بود."));reader.readAsDataURL(blob)});
   const encoded=String(dataUrl).split(",")[1]||"";
   const accepted=window.AndroidReportBridge.saveBase64File(encoded,fileName,"application/pdf");
   if(!accepted)throw new Error("ارسال فایل به پنجره ذخیره گوشی ناموفق بود.");
   if(button)button.textContent="در انتظار انتخاب محل ذخیره...";
   await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{delete window.onAndroidReportSaveResult;reject(new Error("پاسخی از پنجره ذخیره گوشی دریافت نشد."))},120000);window.onAndroidReportSaveResult=(ok,message)=>{clearTimeout(timer);delete window.onAndroidReportSaveResult;if(ok)resolve(message);else reject(new Error(message||"ذخیره لغو یا ناموفق شد."))}});
   if(status)status.textContent="✅ طرح درس در حافظه دستگاه ذخیره شد.";
  }else{
   const url=URL.createObjectURL(blob),a=document.createElement("a");
   a.href=url;a.download=fileName;a.style.display="none";document.body.appendChild(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000);
   if(status)status.textContent="PDF ساخته شد؛ فایل را در پوشه دانلودها ذخیره کن.";
  }
 }catch(error){
  console.error("PDF generation error:",error);
  if(status)status.textContent="ساخت PDF انجام نشد: "+(error.message||"خطای نامشخص");
  alert("ساخت PDF ناموفق بود؛ فایل خراب دانلود نمی‌شود.\\n"+(error.message||"خطای نامشخص"));
 }finally{if(button){button.disabled=false;button.textContent="📄 ذخیره طرح درس در دستگاه"}}
};
window.readSchoolPlan=async id=>{const box=$("portalContent");if(!hasPlanAccess()){planPasswordCard(box,"student");return}const r=await db.from("school_lesson_plans").select("*").eq("id",id).single();if(r.error){alert("طرح درس باز نشد.");return}const p=r.data;studentPlanView="detail";box.innerHTML='<button type="button" class="backBtn pl-screen-only" onclick="returnToStudentSections()">⬅ بازگشت</button><button type="button" class="pa-btn pl-screen-only" onclick="openStudentPlanSubject(\''+studentPlanCurrentType+'\',\''+encodeURIComponent(studentPlanCurrentSubject)+'\')">⬅ بازگشت'+esc(studentPlanCurrentSubject)+'</button><button id="plPdfButton" type="button" class="pa-btn pl-screen-only" onclick="downloadPlanPdf()">📄 ذخیره طرح درس در دستگاه</button> <button type="button" class="pa-btn pl-screen-only" onclick="downloadPlanPdf()">🖨️ چاپ / ذخیره PDF</button><span id="plPdfStatus" class="pl-screen-only" role="status" style="display:inline-block;margin:6px;color:#24577f"></span><article class="pl-sheet"><header class="pl-school-header"><div class="pl-school-mark">✦</div><div><h2>مدرسه انقلاب پیری دن</h2><p>طرح درس آموزشی</p></div><div class="pl-school-mark">✦</div></header><div class="pl-doc-title"><h2>'+esc(p.title)+'</h2><div class="pl-meta-grid"><span>پایه: '+(p.grade===2?"دوم":"ششم")+'</span><span>درس: '+esc(p.subject)+'</span><span>نوع: '+typeName(p.plan_type)+'</span><span>سال تحصیلی: '+esc(p.school_year||"")+'</span><span>تاریخ اجرا: '+esc(p.plan_date||"—")+'</span><span>آموزگار: محسن آرامش</span></div></div><div class="pl-content">'+renderPlanContent(p.content)+'</div><footer class="pl-sign">آموزگار: محسن آرامش</footer></article>';scrollToPortalSection()};
const original=window.openSection;if(original)window.openSection=function(which){if(which==="plans"){const box=$("portalContent");box.classList.remove("hidden");if(hasPlanAccess())studentPlans(box);else planPasswordCard(box,"student");scrollToPortalSection()}else original(which)};
const login=window.teacherLogin;if(login)window.teacherLogin=async function(){await login();if(!$("teacherData").classList.contains("hidden"))loadAdminPlans()};
 const logout=window.teacherLogout;if(logout)window.teacherLogout=async function(){clearPlanAccess();await logout();if($("planAdmin"))$("planAdmin").style.display="";if($("planJsonPublisher"))$("planJsonPublisher").style.display="";if($("planPasswordManager"))$("planPasswordManager").style.display=""};
const style=document.createElement("style");style.textContent=`.pl-lock-card{margin:16px auto;padding:22px;max-width:520px;text-align:center;background:linear-gradient(145deg,#fff,#eef6ff);border:1px solid #cbdced;border-radius:18px;box-shadow:0 8px 24px #244a7718}.pl-lock-card input{display:block;box-sizing:border-box;width:100%;max-width:340px;margin:14px auto;padding:12px;border:1px solid #b9cadd;border-radius:10px;font:inherit;text-align:center}.pl-lock-card button{font:inherit;padding:11px 18px;border:0;border-radius:10px;background:#2877bd;color:#fff}.pl-lock-card p{line-height:1.9}.pa-field{display:block;width:96%;box-sizing:border-box;padding:11px;margin:9px 0;border:1px solid #cbd8e8;border-radius:10px;font:inherit}.pa-btn{font:inherit;border:0;border-radius:10px;padding:10px 15px;background:#2877bd;color:white;margin:5px}.pa-admin-card{background:#f5f9ff;border:1px solid #d8e6f5;border-radius:13px;padding:13px;margin:10px 0}.pl-head{text-align:center;color:#214b7c}.pl-icon{font-size:42px}.pl-subject-intro{text-align:center;color:#365775;margin:16px 0}.pl-subject-card{min-height:125px}.pl-subject-title{color:#214b7c;text-align:center;margin:18px 0}.pl-grid,.pl-glass-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px;margin:18px 0}.pl-card{background:linear-gradient(145deg,#ffffffd9,#eaf4ffd9);color:#23436b;border:1px solid #ffffffc9;border-radius:19px;min-height:115px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;box-shadow:0 8px 22px #244a7718;backdrop-filter:blur(12px)}.pl-card span{font-size:31px}.pl-card small,.pl-glass small{font-size:12px;color:#64748b}.pl-glass{background:linear-gradient(135deg,#ffffffb8,#dceeff9c);border:1px solid #ffffffd9;border-radius:16px;min-height:100px;padding:14px;color:#21436a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;box-shadow:0 8px 24px #244a7720;backdrop-filter:blur(14px)}.pl-glass span{font-size:26px}.pl-glass strong{text-align:center}.pl-sheet{background:linear-gradient(145deg,#ffffffed,#eff7ffed);border:1px solid #ffffff;border-radius:19px;padding:17px;box-shadow:0 10px 26px #244a7718}.pl-content{line-height:2;white-space:normal;margin-top:18px;font-size:16px;overflow-wrap:anywhere;color:#26384b}.pl-school-header{display:flex;align-items:center;justify-content:space-between;text-align:center;padding:10px 8px 15px;border-bottom:3px double #315b82;color:#183d61}.pl-school-header h2{margin:0;font-size:22px}.pl-school-header p{margin:4px 0 0}.pl-school-mark{font-size:25px;color:#b38b42}.pl-doc-title{margin:16px 0;padding:12px;border:1px solid #c8d8e8;border-radius:12px;background:#f2f7fc}.pl-doc-title>h2{text-align:center;color:#173f67;margin:0 0 12px}.pl-meta-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.pl-meta-grid span{padding:7px 9px;background:#fff;border:1px solid #dce6ef;border-radius:7px;font-size:13px}.pl-section-heading{color:#174b78;background:#eaf3fb;padding:10px;border-right:4px solid #bd9146;border-radius:7px;font-size:18px}.pl-section-title{color:#24577f;margin:18px 0 8px;padding-bottom:5px;border-bottom:1px solid #d5e1ec;font-size:16px}.pl-paragraph{margin:7px 0}.pl-list{margin:5px 0;padding-right:24px}.pl-list li{margin:5px 0}.pl-table-wrap{overflow-x:auto;margin:10px 0 16px}.pl-table{width:100%;border-collapse:collapse;font-size:13px}.pl-table th,.pl-table td{border:1px solid #aebfd0;padding:8px;text-align:right;vertical-align:top}.pl-table th{background:#e5eff8;color:#173f67}.pl-table tr:nth-child(even) td{background:#f7fafd}.pl-sign{text-align:left;margin-top:25px;padding-top:12px;border-top:1px dashed #9fb2c5;font-weight:bold;color:#214d73}@media print{@page{size:A4;margin:15mm}html,body{background:#fff!important;margin:0!important;padding:0!important}body *{visibility:hidden!important}.pl-sheet,.pl-sheet *{visibility:visible!important}.pl-sheet{position:absolute!important;left:0!important;top:0!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#fff!important;color:#000!important;break-inside:auto}.pl-screen-only,.pl-print-btn{display:none!important}.pl-content{font-size:14pt!important;line-height:2!important;color:#000!important}.pl-sheet h2,.pl-sheet p,.pl-sheet small{color:#000!important}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;
/* تنظیم نهایی صفحه A4، فاصله جدول‌ها و حذف کنترل‌ها از چاپ */
style.textContent+=".pl-sheet{box-sizing:border-box;width:100%;max-width:190mm;margin:16px auto;padding:10mm;background:#fff;color:#17212b;overflow:visible}\n.pl-content{box-sizing:border-box;width:100%;overflow:visible;overflow-wrap:anywhere;word-break:normal}\n.pl-section-heading{margin:12px 0 8px;padding:8px 10px;font-size:15pt;line-height:1.5}\n.pl-section-title{margin:10px 0 6px;font-size:12pt;line-height:1.5}\n.pl-paragraph{margin:5px 0;line-height:1.75}\n.pl-list{margin:5px 0;padding-right:22px}.pl-list li{margin:3px 0;line-height:1.7}\n.pl-table-wrap{box-sizing:border-box;width:calc(100% - 4mm);max-width:calc(100% - 4mm);margin:8px 2mm 13px;overflow:visible;break-inside:auto;page-break-inside:auto}\n.pl-table{width:100%;max-width:100%;table-layout:fixed;border-collapse:collapse;border:1.2px solid #333;font-size:10pt;direction:rtl;margin:0}\n.pl-table th,.pl-table td{box-sizing:border-box;border:1px solid #333;padding:6px 8px;text-align:right;vertical-align:middle;white-space:normal;overflow-wrap:anywhere;word-break:normal;line-height:1.55}\n.pl-table thead{display:table-header-group}.pl-table tfoot{display:table-footer-group}.pl-table tr{break-inside:avoid;page-break-inside:avoid}\n.pl-table th{font-weight:700;background:#e9eef3;color:#111}.pl-table td{color:#111}\n.pl-section-heading,.pl-section-title{break-after:avoid-page;page-break-after:avoid}\n@media print{\n @page{size:A4 landscape;margin:10mm}\n html,body{display:block!important;position:static!important;width:210mm!important;height:auto!important;min-width:0!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fff!important}\n body *{visibility:hidden!important}\n #portalContent,#portalContent *{visibility:visible!important}\n #portalContent{display:block!important;position:static!important;width:100%!important;max-width:none!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;margin:0!important;padding:0!important;background:#fff!important}\n #portalContent button,#portalContent .pl-screen-only,.pl-screen-only,.pl-print-btn{display:none!important;visibility:hidden!important}\n #portalContent .pl-sheet{display:block!important;position:static!important;box-sizing:border-box!important;width:277mm!important;max-width:277mm!important;min-width:0!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#fff!important;color:#000!important;overflow:visible!important;transform:none!important}\n .pl-school-header{break-after:avoid-page;page-break-after:avoid}.pl-doc-title{break-after:avoid-page;page-break-after:avoid;background:#fff!important}\n .pl-meta-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px!important}\n .pl-meta-grid span{background:#fff!important;border:1px solid #555!important;padding:5px!important;font-size:9.5pt!important}\n .pl-content{width:100%!important;font-size:10pt!important;line-height:1.65!important;color:#000!important;overflow:visible!important}\n .pl-paragraph{margin:4px 0!important;orphans:3;widows:3}.pl-section-heading{font-size:13pt!important;margin:9px 0 6px!important}.pl-section-title{font-size:11pt!important;margin:8px 0 5px!important}\n .pl-table-wrap{box-sizing:border-box!important;width:calc(100% - 4mm)!important;max-width:calc(100% - 4mm)!important;margin:7px 2mm 11px!important;overflow:visible!important;break-inside:auto!important}\n .pl-table{width:100%!important;max-width:100%!important;table-layout:fixed!important;font-size:8.8pt!important}\n .pl-table th,.pl-table td{border:1px solid #222!important;padding:5px 7px!important;line-height:1.4!important}\n .pl-table th{background:#e9eef3!important;color:#000!important}.pl-table tr{break-inside:avoid!important;page-break-inside:avoid!important}\n .pl-sign{color:#000!important;break-inside:avoid;page-break-inside:avoid}\n *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}\n}";
window.setupPlanAdmin=setup;
document.head.appendChild(style);if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup);else setup();
})();