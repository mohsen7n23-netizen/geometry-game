(function(){
"use strict";
const $=id=>document.getElementById(id);
const dbx=()=>typeof db!=="undefined"?db:null;
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let roster=[],activeStudent=null,editingAssessment=null;
function css(){if($("studentReportsCss"))return;const s=document.createElement("style");s.id="studentReportsCss";s.textContent=".sr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}.sr-grid label{display:block;font-weight:bold;font-size:15px}.sr-grid input,.sr-grid select,.sr-grid textarea{width:100%;box-sizing:border-box;margin:6px 0 12px;padding:11px}.sr-card{border:1px solid #d9e6f5;border-radius:15px;background:#f8fbff;padding:14px;margin:12px 0}.sr-actions{display:flex;gap:7px;flex-wrap:wrap}.sr-actions button{font-size:14px;padding:9px 12px}.sr-muted{color:#64748b;font-size:14px}.sr-rating{display:inline-block;border-radius:20px;background:#e4f1ff;color:#17477d;padding:3px 10px;font-weight:bold}.sr-login{max-width:520px;margin:20px auto;text-align:center;background:#f6faff;border:1px solid #d8e6f5;border-radius:18px;padding:18px}.sr-login input{display:block;width:100%;box-sizing:border-box;margin:9px 0;padding:12px}.sr-report{background:#fff;border:2px solid #b8cce4;border-radius:18px;padding:16px;margin:15px 0;box-shadow:0 5px 18px #244a7712}.sr-report h2,.sr-report h3{text-align:center}.sr-report table{width:100%;border-collapse:collapse;table-layout:fixed}.sr-report th,.sr-report td{border:1.5px solid #6f89a8;padding:8px;text-align:center;vertical-align:middle;overflow-wrap:anywhere}.sr-report th{background:#e8f1fc;color:#173e68}.sr-school-head{border:3px double #315d8b;border-radius:10px;padding:8px;margin-bottom:8px;text-align:center;background:linear-gradient(135deg,#f0f6ff,#fff);line-height:1.45}.sr-school-head h2{margin:3px 0;color:#173e68;font-size:20px}.sr-ministry{font-weight:900;color:#173e68;font-size:16px}.sr-school-sub{font-weight:bold;color:#426487;font-size:13px}.sr-report-caption{font-weight:bold;font-size:14px;color:#173e68}.sr-student-meta{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:8px 0}.sr-student-meta span{border:1px solid #b8cce4;border-radius:6px;padding:6px;background:#f8fbff;font-size:12px}.sr-issue-top{text-align:left;font-size:11px;font-weight:bold;color:#405a78;margin:4px 0}.sr-term-title{text-align:center;margin:7px 0;font-size:16px;color:#173e68}.sr-absence-line{text-align:center;font-size:12px;margin:4px 0 7px}.sr-absence-row td{font-weight:700;background:#f3f7fb}.sr-grade-table{margin-top:4px}.sr-grade-table th,.sr-grade-table td{font-size:12px;padding:6px;line-height:1.3}.sr-signature{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-top:18px;padding-top:9px;border-top:1px dashed #7892b0;font-weight:bold}.sr-signature div{flex:1;text-align:center;font-size:12px}.sr-stamp-area{flex:1;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px}.sr-stamp-label{display:block;font-size:9px!important;font-weight:normal;color:#405a78;line-height:1.2}.sr-stamp{flex:none!important;width:105px;height:75px;max-width:105px;border:2px dashed #7892b0;border-radius:50%;box-sizing:border-box;background:transparent}.sr-print-date{text-align:left;color:#405a78;margin-top:7px;font-size:10px}@media print{html,body{display:block!important;position:static!important;width:210mm!important;height:auto!important;min-height:0!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fff!important}body{transform:none!important}body *{visibility:hidden!important}#portalContent,#portalContent *{visibility:visible!important}#portalContent{display:block!important;position:static!important;inset:auto!important;left:auto!important;top:auto!important;float:none!important;transform:none!important;align-self:stretch!important;justify-content:flex-start!important;align-items:stretch!important;width:100%!important;max-width:none!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;margin:0!important;padding:0!important;background:#fff!important}#portalContent button,.sr-screen-actions{display:none!important}.sr-report-page{display:block!important;position:static!important;float:none!important;transform:none!important;box-sizing:border-box!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;border:1px solid #8aa3bf!important;box-shadow:none!important;border-radius:0!important;padding:2mm!important;margin:0!important;page-break-before:avoid!important;page-break-after:avoid!important;break-before:avoid!important;break-after:avoid-page!important;page-break-inside:avoid!important;break-inside:avoid!important}.sr-school-head{background:#fff!important;padding:3px!important;margin:0 0 3px!important;border-width:2px!important}.sr-school-head h2{font-size:16px!important;margin:2px 0!important}.sr-ministry{font-size:13px!important}.sr-school-sub{font-size:10px!important}.sr-report-caption{font-size:11px!important}.sr-issue-top{text-align:left!important;font-size:9px!important;margin:2px 0!important}.sr-student-meta{gap:2px!important;margin:3px 0!important}.sr-student-meta span{padding:3px!important;font-size:9px!important}.sr-term-title{font-size:12px!important;margin:3px 0!important}.sr-absence-line{font-size:9px!important;margin:2px 0!important}.sr-grade-table th,.sr-grade-table td{font-size:8px!important;padding:2px 3px!important;line-height:1.05!important}.sr-signature{margin-top:5px!important;padding-top:3px!important;gap:3px!important}.sr-signature div{font-size:8px!important}.sr-stamp-area{gap:2px!important}.sr-stamp-label{font-size:7px!important}.sr-stamp{width:58px!important;height:46px!important;max-width:58px!important}.sr-print-date{display:none!important}.sr-print-one .sr-report-page{display:none!important}.sr-print-one .sr-report-page.sr-print-target{display:block!important}@page{size:A4 portrait;margin:3mm}}";document.head.appendChild(s)}
function teacherSetup(){
 const nav=document.querySelector("#teacherData .teacher-nav");if(!nav)return;
 let b=nav.querySelector('[data-id="td-student-reports"]');
 if(!b){b=document.createElement("button");b.type="button";b.dataset.id="td-student-reports";b.innerHTML="<span>📋</span>صدور کارنامه درسی";nav.appendChild(b);b.onclick=openTeacherReports}
 let panel=$("td-student-reports");
 if(!panel){panel=document.createElement("section");panel.id="td-student-reports";panel.className="teacher-panel";panel.hidden=true;panel.innerHTML="<h3>📋 صدور کارنامه درسی دانش‌آموزان</h3><p>پایه را انتخاب کن؛ سپس برای هر دانش‌آموز ارزشیابی درس‌ها و رمز اختصاصی کارنامه را ثبت کن.</p><label>پایه تحصیلی <select id='srGradeFilter'><option value='1'>پایه اول</option><option value='2'>پایه دوم</option><option value='3'>پایه سوم</option><option value='4'>پایه چهارم</option><option value='5'>پایه پنجم</option><option value='6'>پایه ششم</option></select></label><button type='button' id='srReload'>به‌روزرسانی فهرست</button><div id='srTeacherList'></div><div id='srEditor'></div>";nav.parentElement.appendChild(panel);const back=document.createElement("button");back.type="button";back.className="backBtn";back.textContent="⬅ بازگشت به پنل مدیریت";back.onclick=()=>{panel.hidden=true;document.getElementById("teacherData")?.scrollIntoView({behavior:"smooth",block:"start"})};panel.insertBefore(back,panel.firstChild);$("srGradeFilter").onchange=loadRoster;$("srReload").onclick=loadRoster}
 // هر بخش دیگر پنل معلم انتخاب شد، پنل کارنامه بسته شود.
 nav.querySelectorAll("button").forEach(x=>{if(x!==b&&!x.dataset.srBound){x.dataset.srBound="1";x.addEventListener("click",()=>{panel.hidden=true;b.classList.remove("active")})}});
}
function openTeacherReports(){teacherSetup();const panel=$("td-student-reports");const nav=document.querySelector("#teacherData .teacher-nav");activeStudent=null;editingAssessment=null;if($("srEditor"))$("srEditor").innerHTML="";document.querySelectorAll("#teacherData .teacher-panel").forEach(p=>p.hidden=p!==panel);nav?.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x.dataset.id==="td-student-reports"));panel.hidden=false;loadRoster();requestAnimationFrame(()=>requestAnimationFrame(()=>{const y=panel.getBoundingClientRect().top+window.pageYOffset-18;window.scrollTo({top:Math.max(0,y),behavior:"smooth"})}));window.scrollSchoolSection?.(panel)}
async function loadRoster(){const box=$("srTeacherList");if(!box)return;box.textContent="در حال دریافت فهرست دانش‌آموزان...";const grade=+$("srGradeFilter").value;const q=await dbx().from("school_students").select("id,grade,first_name,last_name,father_name,national_id").eq("grade",grade).order("last_name").order("first_name");if(q.error){box.textContent="خطا در دریافت فهرست: "+q.error.message;return}roster=q.data||[];if(!roster.length){box.textContent="برای این پایه هنوز دانش‌آموزی ثبت نشده است.";return}box.innerHTML=roster.map((s,i)=>"<article class='sr-card'><b>"+(i+1)+". "+esc(s.first_name+" "+s.last_name)+"</b><div class='sr-muted'>"+("پایه "+gradeNames[grade-1])+" · کد ملی: "+esc(s.national_id||"ثبت نشده")+"</div><div class='sr-actions'><button type='button' data-grade='"+s.id+"'>📝 ثبت / ویرایش ارزشیابی درس‌ها</button><button type='button' data-pass='"+s.id+"'>🔐 تعیین رمز کارنامه</button><button type='button' data-print-student-report='"+s.id+"'>🖨️ چاپ کارنامه</button></div></article>").join("");box.querySelectorAll("[data-grade]").forEach(x=>x.onclick=()=>assessmentEditor(+x.dataset.grade));box.querySelectorAll("[data-pass]").forEach(x=>x.onclick=()=>passwordEditor(+x.dataset.pass));box.querySelectorAll("[data-print-student-report]").forEach(x=>x.onclick=()=>printStudentReportForManager(+x.dataset.printStudentReport))}
const SUBJECTS={1:["قرآن","فارسی","نگارش","ریاضی","علوم تجربی","هنر","تربیت بدنی","انضباط","فعالیت در کلاس‌های مجازی"],2:["فارسی","نگارش","ریاضی","علوم تجربی","قرآن","هدیه‌های آسمان","هنر","تربیت بدنی","انضباط","فعالیت در کلاس‌های مجازی"],3:["فارسی","نگارش","ریاضی","علوم تجربی","مطالعات اجتماعی","قرآن","هدیه‌های آسمان","هنر","تربیت بدنی","انضباط","فعالیت در کلاس‌های مجازی"],4:["فارسی","نگارش","ریاضی","علوم تجربی","مطالعات اجتماعی","قرآن","هدیه‌های آسمان","هنر","تربیت بدنی","انضباط","فعالیت در کلاس‌های مجازی"],5:["فارسی","نگارش","ریاضی","علوم تجربی","مطالعات اجتماعی","قرآن","هدیه‌های آسمان","هنر","تربیت بدنی","انضباط","فعالیت در کلاس‌های مجازی"],6:["فارسی","نگارش","ریاضی","علوم تجربی","مطالعات اجتماعی","قرآن","هدیه‌های آسمان","کار و فناوری","تفکر و پژوهش","هنر","تربیت بدنی","انضباط","فعالیت در کلاس‌های مجازی"]};const gradeNames=["اول","دوم","سوم","چهارم","پنجم","ششم"];
async function assessmentEditor(id){
 const s=roster.find(x=>x.id===id);if(!s)return;activeStudent=s;editingAssessment=null;const box=$("srEditor");
 box.innerHTML="<section class='sr-card'><h4>صدور / ویرایش کارنامه: "+esc(s.first_name+" "+s.last_name)+"</h4><p class='sr-muted'>نام پدر: "+esc(s.father_name||"ثبت نشده")+" · مدرسه انقلاب پیری دن · آموزگار: محسن آرامش</p><div class='sr-grid'><label>نوع کارنامه<select id='srReportType'><option value='monthly'>ماهانه</option><option value='multimonth'>چندماهه</option><option value='term1'>نوبت اول</option><option value='term2'>نوبت دوم</option></select></label><label>ماه کارنامه<select id='srReportPeriod'><option>مهر</option><option>آبان</option><option>آذر</option><option>دی</option><option>بهمن</option><option>اسفند</option><option>فروردین</option><option>اردیبهشت</option><option>خرداد</option></select></label></div><div id='srMultiMonthsWrap' class='sr-card' hidden><b>ماه‌های کارنامه چندماهه را انتخاب کن:</b><div class='sr-grid' style='grid-template-columns:repeat(3,minmax(0,1fr));margin-top:8px'><label style='font-weight:normal'><input type='checkbox' name='srMultiMonth' value='مهر' style='width:auto;margin:0 4px'>مهر</label><label style='font-weight:normal'><input type='checkbox' name='srMultiMonth' value='آبان' style='width:auto;margin:0 4px'>آبان</label><label style='font-weight:normal'><input type='checkbox' name='srMultiMonth' value='آذر' style='width:auto;margin:0 4px'>آذر</label><label style='font-weight:normal'><input type='checkbox' name='srMultiMonth' value='دی' style='width:auto;margin:0 4px'>دی</label><label style='font-weight:normal'><input type='checkbox' name='srMultiMonth' value='بهمن' style='width:auto;margin:0 4px'>بهمن</label><label style='font-weight:normal'><input type='checkbox' name='srMultiMonth' value='اسفند' style='width:auto;margin:0 4px'>اسفند</label><label style='font-weight:normal'><input type='checkbox' name='srMultiMonth' value='فروردین' style='width:auto;margin:0 4px'>فروردین</label><label style='font-weight:normal'><input type='checkbox' name='srMultiMonth' value='اردیبهشت' style='width:auto;margin:0 4px'>اردیبهشت</label><label style='font-weight:normal'><input type='checkbox' name='srMultiMonth' value='خرداد' style='width:auto;margin:0 4px'>خرداد</label></div></div><p class='sr-muted'>درس‌ها خودکار نمایش داده می‌شوند. برای هر درس ارزشیابی توصیفی را انتخاب و در صورت نیاز توضیح آموزگار را وارد کن. درس‌های بدون انتخاب ذخیره نمی‌شوند.</p><div id='srMonthlyAbsenceWrap' class='sr-card'><label id='srAbsenceLabel'>تعداد غیبت‌های این ماه <input id='srMonthlyAbsences' type='number' min='0' step='1' inputmode='numeric' value='0' style='max-width:150px'></label></div><div id='srSubjectRows'></div><div class='sr-actions'><button type='button' id='srSaveAssessment'>ثبت همه ارزشیابی‌ها</button></div><p id='srAssessmentMsg' class='sr-muted'></p><div id='srExisting'></div></section>";
 const sync=()=>{const t=$("srReportType").value;$("srReportPeriod").disabled=t!=="monthly";$("srMultiMonthsWrap").hidden=t!=="multimonth";$("srMonthlyAbsenceWrap").hidden=!(t==="monthly"||t==="multimonth");$("srAbsenceLabel").childNodes[0].textContent=t==="multimonth"?"مجموع غیبت‌ها در ماه‌های انتخاب‌شده ":"تعداد غیبت‌های این ماه ";};
 $("srReportType").onchange=()=>{sync();loadSubjectRows(id);};$("srReportPeriod").onchange=()=>loadSubjectRows(id);document.querySelectorAll("input[name='srMultiMonth']").forEach(x=>x.onchange=()=>loadSubjectRows(id));sync();$("srSaveAssessment").onclick=saveAssessment;await loadSubjectRows(id);box.scrollIntoView({behavior:"smooth",block:"center"});
}
function selectedMultiMonths(){return [...document.querySelectorAll("input[name='srMultiMonth']:checked")].map(x=>x.value)}
function assessmentTerm(){const t=$("srReportType").value;if(t==="monthly")return "ماهانه - "+$("srReportPeriod").value;if(t==="multimonth")return "چندماهه - "+selectedMultiMonths().join("، ");return t==="term1"?"نوبت اول":"نوبت دوم"}
async function loadSubjectRows(id){
 const type=$("srReportType").value,term=assessmentTerm();
 if(type==="multimonth"&&selectedMultiMonths().length<2){$("srAssessmentMsg").textContent="برای کارنامه چندماهه، دست‌کم دو ماه را انتخاب کن.";return;}
 const q=await dbx().from("school_student_assessments").select("*").eq("student_id",id).eq("term",term);
 if(q.error){$("srAssessmentMsg").textContent="دریافت ارزشیابی‌های قبلی ناموفق بود: "+q.error.message;return;}
 const existing=new Map((q.data||[]).map(x=>[x.subject,x]));if(type==="monthly"||type==="multimonth")$("srMonthlyAbsences").value=String(q.data?.[0]?.monthly_absences??0);
 $("srSubjectRows").innerHTML=SUBJECTS[activeStudent.grade].map((subject,i)=>{const a=existing.get(subject);return "<div class='sr-card sr-subject-row' data-subject='"+esc(subject)+"' data-existing-id='"+(a?esc(a.id):"")+"'><b>"+(i+1)+". "+esc(subject)+"</b><div class='sr-grid'><label>ارزشیابی توصیفی<select class='sr-row-rating'><option value=''>انتخاب ارزشیابی</option>"+["خیلی خوب","خوب","قابل قبول","نیازمند تلاش بیشتر"].map(v=>"<option "+(a&&a.descriptive_grade===v?"selected":"")+">"+v+"</option>").join("")+"</select></label><label>توضیحات آموزگار<textarea class='sr-row-note' rows='2' placeholder='توضیح کوتاه درباره پیشرفت دانش‌آموز'>"+esc(a?.teacher_note||"")+"</textarea></label></div></div>";}).join("");
 const all=await dbx().from("school_student_assessments").select("id,term,subject").eq("student_id",id);
 if(all.error){$("srAssessmentMsg").textContent="دریافت فهرست کارنامه‌ها ناموفق بود: "+all.error.message;return;}
 renderExisting(all.data||[]);
}
function renderExisting(items){
 const box=$("srExisting"),groups=new Map();
 items.forEach(x=>{const k=x.term||"کارنامه قبلی";if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x);});
 box.innerHTML="<h4>کارنامه‌های صادرشده</h4>"+(groups.size?[...groups.entries()].map(([term,rows])=>"<section class='sr-card'><div class='sr-actions' style='align-items:center;justify-content:space-between'><b>📋 "+esc(term)+"</b><div class='sr-actions'><button type='button' data-edit-report='"+esc(term)+"'>✏️ ویرایش کارنامه</button><button type='button' data-delete-report='"+esc(term)+"' style='background:#b42318;color:white'>🗑️ حذف کارنامه</button></div></div><p class='sr-muted'>"+rows.length+" درس ثبت‌شده</p></section>").join(""):"هنوز کارنامه‌ای برای این ماه یا نوبت ثبت نشده است.");
 box.querySelectorAll("[data-edit-report]").forEach(x=>x.onclick=()=>editReportGroup(x.dataset.editReport));
 box.querySelectorAll("[data-delete-report]").forEach(x=>x.onclick=()=>deleteReportGroup(x.dataset.deleteReport));
}
async function editReportGroup(term){
 if(term.startsWith("ماهانه - ")){$("srReportType").value="monthly";$("srReportPeriod").value=term.replace("ماهانه - ","");}
 else if(term.startsWith("چندماهه - ")){$("srReportType").value="multimonth";const chosen=term.replace("چندماهه - ","").split("، ").filter(Boolean);document.querySelectorAll("input[name='srMultiMonth']").forEach(x=>x.checked=chosen.includes(x.value));}
 else if(term==="نوبت اول")$("srReportType").value="term1";else if(term==="نوبت دوم")$("srReportType").value="term2";
 $("srReportType").dispatchEvent(new Event("change"));
 await loadSubjectRows(activeStudent.id);
 $("srSubjectRows")?.scrollIntoView({behavior:"smooth",block:"start"});
}
async function deleteReportGroup(term){if(!confirm("تمام درس‌های ثبت‌شده در «"+term+"» حذف شوند؟"))return;const q=await dbx().from("school_student_assessments").delete().eq("student_id",activeStudent.id).eq("term",term);if(q.error){alert("حذف کارنامه ناموفق بود: "+q.error.message);return}assessmentEditor(activeStudent.id)}
async function editAssessment(id,items){
 const item=items.find(x=>x.id===id);if(!item)return;
 const term=item.term||"";
 if(term.startsWith("ماهانه - ")){$("srReportType").value="monthly";$("srReportPeriod").value=term.replace("ماهانه - ","");}
 else if(term==="نوبت اول")$("srReportType").value="term1";else if(term==="نوبت دوم")$("srReportType").value="term2";
 $("srReportType").dispatchEvent(new Event("change"));
 await loadSubjectRows(activeStudent.id);
 const row=[...$("srSubjectRows").querySelectorAll(".sr-subject-row")].find(x=>x.dataset.subject===item.subject);
 if(row){row.querySelector(".sr-row-rating").value=item.descriptive_grade||"";row.querySelector(".sr-row-note").value=item.teacher_note||"";row.scrollIntoView({behavior:"smooth",block:"center"});}
}async function saveAssessment(){
 const rows=[...$("srSubjectRows").querySelectorAll(".sr-subject-row")],type=$("srReportType").value,term=assessmentTerm(),date=new Date().toISOString().slice(0,10),absences=(type==="monthly"||type==="multimonth")?Number($("srMonthlyAbsences").value):null,updates=[];if(type==="multimonth"&&selectedMultiMonths().length<2){$("srAssessmentMsg").textContent="برای کارنامه چندماهه، دست‌کم دو ماه را انتخاب کن.";return;}if((type==="monthly"||type==="multimonth")&&(!Number.isInteger(absences)||absences<0)){$("srAssessmentMsg").textContent="تعداد غیبت باید یک عدد صحیح صفر یا بیشتر باشد.";return;}
 for(const row of rows){const rating=row.querySelector(".sr-row-rating").value;if(!rating)continue;updates.push({id:row.dataset.existingId||null,payload:{student_id:activeStudent.id,subject:row.dataset.subject,term,descriptive_grade:rating,teacher_note:row.querySelector(".sr-row-note").value.trim(),assessment_date:date,monthly_absences:absences}});}
 if(!updates.length){$("srAssessmentMsg").textContent="برای ثبت، دست‌کم ارزشیابی یک درس را انتخاب کن.";return;}
 $("srSaveAssessment").disabled=true;$("srAssessmentMsg").textContent="در حال ذخیره ارزشیابی‌ها...";
 for(const item of updates){const q=item.id?await dbx().from("school_student_assessments").update(item.payload).eq("id",item.id):await dbx().from("school_student_assessments").insert(item.payload);if(q.error){$("srAssessmentMsg").textContent="ذخیره درس «"+item.payload.subject+"» ناموفق بود: "+q.error.message;$("srSaveAssessment").disabled=false;return;}}
 $("srSaveAssessment").disabled=false;$("srAssessmentMsg").textContent="ارزشیابی‌های انتخاب‌شده با موفقیت ثبت شدند.";await loadSubjectRows(activeStudent.id);
}async function deleteAssessment(id){if(!confirm("این ارزشیابی حذف شود؟"))return;const q=await dbx().from("school_student_assessments").delete().eq("id",id);if(q.error){alert(q.error.message);return}assessmentEditor(activeStudent.id)}
async function printStudentReportForManager(id){
 const student=roster.find(x=>x.id===id);if(!student)return;
 const button=document.querySelector("[data-print-student-report='"+id+"']");
 if(button){button.disabled=true;button.textContent="در حال آماده‌سازی...";}
 let frame=null,oldHTML=null;
 try{
  const q=await dbx().from("school_student_assessments").select("*").eq("student_id",id);
  if(q.error)throw q.error;
  if(!q.data?.length){alert("برای این دانش‌آموز هنوز کارنامه‌ای صادر نشده است.");return;}
  const box=$("portalContent");if(!box)throw new Error("بخش چاپ کارنامه پیدا نشد.");
  oldHTML=box.innerHTML;
  renderReport({...student,assessments:q.data});
  const pages=[...box.querySelectorAll(".sr-report-page")].map(x=>x.cloneNode(true));
  box.innerHTML=oldHTML;oldHTML=null;
  if(!pages.length)throw new Error("محتوای کارنامه برای چاپ ساخته نشد.");
  frame=document.createElement("iframe");
  frame.title="چاپ کارنامه دانش‌آموز";
  frame.style.cssText="position:fixed;left:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
  document.body.appendChild(frame);
  const baseCss=document.getElementById("studentReportsCss")?.textContent||"";
  const printCss=`
   @page{size:A4 portrait;margin:5mm}
   html,body{margin:0!important;padding:0!important;width:100%!important;background:#fff!important;color:#172b42!important;font-family:Tahoma,Arial,sans-serif}
   #portalContent{display:block!important;width:100%!important;margin:0!important;padding:0!important}
   .sr-report-page{display:block!important;box-sizing:border-box!important;width:100%!important;height:287mm!important;max-height:287mm!important;overflow:hidden!important;margin:0!important;padding:3mm!important;border:1px solid #8aa3bf!important;border-radius:0!important;box-shadow:none!important;break-after:page!important;page-break-after:always!important;break-inside:avoid!important;page-break-inside:avoid!important}
   .sr-report-page:last-child{break-after:auto!important;page-break-after:auto!important}
   .sr-report-page *{box-sizing:border-box}
   .sr-report-page .sr-school-head{padding:3px!important;margin:0 0 3px!important}
   .sr-report-page .sr-school-head h2{font-size:16px!important;margin:2px 0!important}
   .sr-report-page .sr-ministry{font-size:13px!important}
   .sr-report-page .sr-school-sub{font-size:10px!important}
   .sr-report-page .sr-report-caption{font-size:11px!important}
   .sr-report-page .sr-issue-top{font-size:9px!important;margin:2px 0!important}
   .sr-report-page .sr-student-meta{gap:2px!important;margin:3px 0!important}
   .sr-report-page .sr-student-meta span{padding:3px!important;font-size:9px!important}
   .sr-report-page .sr-term-title{font-size:12px!important;margin:3px 0!important}
   .sr-report-page .sr-grade-table{margin-top:3px!important}
   .sr-report-page .sr-grade-table th,.sr-report-page .sr-grade-table td{font-size:8px!important;padding:2px 3px!important;line-height:1.05!important}
   .sr-report-page .sr-signature{margin-top:5px!important;padding-top:3px!important;gap:3px!important}
   .sr-report-page .sr-signature div{font-size:8px!important}
   .sr-report-page .sr-stamp{width:58px!important;height:46px!important;max-width:58px!important}
   .sr-report-page .sr-stamp-label{font-size:7px!important}
   .sr-report-page .sr-screen-actions{display:none!important}
   .sr-report-page .sr-print-date{display:none!important}
   `;
  const doc=frame.contentDocument;
  doc.open();
  doc.write("<!doctype html><html lang='fa' dir='rtl'><head><meta charset='utf-8'><title>چاپ کارنامه</title><style>"+baseCss+"\n"+printCss+"</style></head><body><main id='portalContent'></main></body></html>");
  doc.close();
  const target=doc.getElementById("portalContent");
  pages.forEach(page=>{page.querySelectorAll(".sr-screen-actions").forEach(x=>x.remove());target.appendChild(page)});
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const win=frame.contentWindow;
  const cleanup=()=>{if(frame?.parentNode)frame.parentNode.removeChild(frame);frame=null};
  win.addEventListener("afterprint",cleanup,{once:true});
  win.focus();
  win.print();
  setTimeout(cleanup,90000);
 }catch(error){
  if(oldHTML!==null){const box=$("portalContent");if(box)box.innerHTML=oldHTML;}
  if(frame?.parentNode)frame.parentNode.removeChild(frame);
  alert("آماده‌سازی چاپ کارنامه ناموفق بود: "+(error?.message||error));
 }finally{if(button){button.disabled=false;button.textContent="🖨️ چاپ کارنامه";}}
}
function passwordEditor(id){const s=roster.find(x=>x.id===id);if(!s)return;const box=$("srEditor");box.innerHTML="<section class='sr-card'><h4>🔐 تعیین رمز کارنامه: "+esc(s.first_name+" "+s.last_name)+"</h4><p>رمز حداقل ۶ نویسه باشد. دانش‌آموز برای مشاهده کارنامه به نام و نام خانوادگی یا کد ملی و این رمز نیاز دارد.</p><label>رمز اختصاصی<input id='srNewPassword' type='password' autocomplete='new-password' minlength='6'></label><button type='button' id='srSavePassword'>ثبت / تغییر رمز کارنامه</button><p id='srPasswordMsg' class='sr-muted'></p></section>";$("srSavePassword").onclick=async()=>{const p=$("srNewPassword").value;if(p.trim().length<6){$("srPasswordMsg").textContent="رمز باید حداقل ۶ نویسه داشته باشد.";return}const q=await dbx().rpc("set_student_report_password",{p_student_id:id,p_password:p});$("srPasswordMsg").textContent=q.error?"ثبت رمز ناموفق بود: "+q.error.message:"رمز کارنامه این دانش‌آموز با موفقیت ثبت / تغییر کرد.";if(!q.error)$("srNewPassword").value=""};box.scrollIntoView({behavior:"smooth",block:"center"})}
function studentEntry(){const box=$("portalContent"),grade=+(localStorage.getItem("school_selected_grade")||2);box.classList.remove("hidden");$("portalMenu")?.classList.add("hidden");box.innerHTML="<button class='backBtn' type='button' onclick='closeStudentRoster()'>⬅ بازگشت به صفحه قبل</button><h2>📋 مشاهده کارنامه درسی</h2><div class='sr-login'><p>پایه "+gradeNames[grade-1]+"</p><p>نام و نام خانوادگی دانش‌آموز و رمز اختصاصی کارنامه را وارد کن.</p><label>نام و نام خانوادگی<input id='srLookupFullName' placeholder='مثلاً محیا آرامش'></label><input id='srLookupPassword' type='password' autocomplete='current-password' placeholder='رمز اختصاصی کارنامه'><button type='button' id='srFindReport'>مشاهده کارنامه</button><p id='srStudentMsg' class='sr-muted' aria-live='polite'></p></div>";window.scrollSchoolSection?.(box);$("srFindReport").onclick=async()=>{const full=$("srLookupFullName").value.trim(),parts=full.split(/\s+/).filter(Boolean),first=parts.shift()||"",last=parts.join(" "),pass=$("srLookupPassword").value;if(!first||!last){$("srStudentMsg").textContent="نام و نام خانوادگی را کامل وارد کن.";return}if(!pass){$("srStudentMsg").textContent="رمز اختصاصی را وارد کن.";return}$("srFindReport").disabled=true;$("srStudentMsg").textContent="در حال بررسی...";const q=await dbx().rpc("student_report_access",{p_grade:grade,p_first_name:first,p_last_name:last,p_national_id:null,p_password:pass});$("srFindReport").disabled=false;if(q.error){$("srStudentMsg").textContent="دریافت کارنامه ناموفق بود: "+q.error.message;return}if(!q.data||!q.data.ok){$("srStudentMsg").textContent=q.data?.message||"اطلاعات واردشده صحیح نیست.";return}renderReport(q.data.student);window.scrollSchoolSection?.(box)}}
function renderReport(s){
 const box=$("portalContent"),a=s.assessments||[],groups=new Map();
 a.forEach(x=>{const key=x.term||"کارنامه‌های قبلی";if(!groups.has(key))groups.set(key,[]);groups.get(key).push(x)});
 const order=[...groups.keys()].sort((x,y)=>{const rank=v=>v.startsWith("ماهانه - ")?0:v.startsWith("چندماهه - ")?1:v==="نوبت اول"?2:v==="نوبت دوم"?3:4;return rank(x)-rank(y)||x.localeCompare(y,"fa")});
 const today=new Intl.DateTimeFormat("fa-IR-u-ca-persian",{year:"numeric",month:"long",day:"numeric"}).format(new Date());
 const header="<header class='sr-school-head'><div class='sr-ministry'>وزارت آموزش و پرورش کشور</div><div class='sr-school-sub'>اداره کل آموزش و پرورش سیستان و بلوچستان</div><div class='sr-school-sub'>کارشناسی سنجش و ارزشیابی راسک</div><h2>مدرسه انقلاب پیری دن</h2><div class='sr-report-caption'>کارنامه توصیفی دانش‌آموز</div></header>";
 const issueDate="<div class='sr-issue-top'>تاریخ صدور: <b>"+today+"</b></div>";
 const meta="<div class='sr-student-meta'><span><b>نام و نام خانوادگی دانش‌آموز:</b> "+esc(s.first_name+" "+s.last_name)+"</span><span><b>پایه تحصیلی:</b> "+gradeNames[s.grade-1]+"</span><span><b>نام پدر / سرپرست:</b> "+esc(s.father_name||"ثبت نشده")+"</span><span><b>نام آموزگار:</b> محسن آرامش</span></div>";
 const subjectOrder=[...(SUBJECTS[s.grade]||SUBJECTS[2])].filter(x=>!["انضباط","فعالیت در کلاس‌های مجازی"].includes(x));subjectOrder.push("انضباط","وضعیت انضباط","فعالیت در کلاس‌های مجازی");
 const pages=order.map((key,index)=>{const rawRows=[...groups.get(key)];const rows=rawRows.filter(x=>!(x.subject==="وضعیت انضباط"&&rawRows.some(y=>y.subject==="انضباط"))).sort((x,y)=>{const ix=subjectOrder.indexOf(x.subject==="وضعیت انضباط"?"انضباط":x.subject),iy=subjectOrder.indexOf(y.subject==="وضعیت انضباط"?"انضباط":y.subject);return (ix<0?999:ix)-(iy<0?999:iy)});return "<article class='sr-report sr-report-page' data-report-page='"+index+"'>"+header+issueDate+meta+"<h3 class='sr-term-title'>"+(key.startsWith("ماهانه - ")?"کارنامه ماهانه "+esc(key.replace("ماهانه - ","")):key.startsWith("چندماهه - ")?"کارنامه عملکرد "+esc(key.replace("چندماهه - ","")):key==="نوبت اول"?"کارنامه نوبت اول":key==="نوبت دوم"?"کارنامه نوبت دوم":"کارنامه "+esc(key))+"</h3>"+""+"<table class='sr-grade-table'><thead><tr><th style='width:8%'>ردیف</th><th style='width:22%'>نام درس</th><th style='width:25%'>ارزشیابی توصیفی</th><th>توضیحات آموزگار</th></tr></thead><tbody>"+rows.map((x,i)=>"<tr><td>"+(i+1)+"</td><td>"+esc(x.subject==="وضعیت انضباط"?"انضباط":x.subject)+"</td><td><b>"+esc(x.descriptive_grade)+"</b></td><td>"+esc(x.teacher_note||"—")+"</td></tr>").join("")+((key.startsWith("ماهانه - ")||key.startsWith("چندماهه - "))?"<tr class='sr-absence-row'><td>"+(rows.length+1)+"</td><td><b>"+(key.startsWith("چندماهه - ")?"مجموع غیبت‌ها":"تعداد غیبت")+"</b></td><td><b>"+esc(groups.get(key)[0]?.monthly_absences??0)+"</b></td><td>"+(key.startsWith("چندماهه - ")?"غیبت‌های ثبت‌شده در ماه‌های انتخاب‌شده":"غیبت‌های ثبت‌شده در این ماه")+"</td></tr>":"")+"</tbody></table><footer class='sr-signature'><div class='sr-teacher-sign'>امضای آموزگار<br><br><b>محسن آرامش</b></div><div class='sr-stamp-area'><span class='sr-stamp-label'>مهر مدرسه</span><div class='sr-stamp' aria-label='محل خالی مهر مدرسه'></div></div><div class='sr-principal-sign'>امضای مدیر<br><br><b>یاسین محمدحسنی</b></div></footer><div class='sr-print-date'>تاریخ چاپ: "+today+"</div><div class='sr-actions sr-screen-actions'><button type='button' data-print-report='"+index+"'>🖨️ چاپ همین کارنامه</button><button type='button' data-save-pdf='"+index+"'>📄 ذخیره PDF</button><button type='button' data-save-image='"+index+"'>🖼️ ذخیره تصویر</button></div></article>";}).join("");
 box.innerHTML="<button class='backBtn sr-screen-actions' type='button' onclick='closeStudentRoster()'>بازگشت</button>"+(pages||"<div class='sr-report'><p class='sr-card' style='text-align:center'>هنوز کارنامه‌ای برای این دانش‌آموز صادر نشده است.</p></div>")+"<div class='sr-actions sr-screen-actions'><button type='button' onclick='window.print()'>🖨️ چاپ همه کارنامه‌ها</button></div>";
 box.querySelectorAll("[data-print-report]").forEach(b=>b.onclick=()=>{box.querySelectorAll(".sr-report-page").forEach(p=>p.classList.toggle("sr-print-target",p.dataset.reportPage===b.dataset.printReport));document.body.classList.add("sr-print-one");window.print()});
 box.querySelectorAll("[data-save-pdf]").forEach(b=>b.onclick=()=>exportReportFile(b.dataset.savePdf,"pdf",b));
 box.querySelectorAll("[data-save-image]").forEach(b=>b.onclick=()=>exportReportFile(b.dataset.saveImage,"png",b));
 const clearPrint=()=>{document.body.classList.remove("sr-print-one");box.querySelectorAll(".sr-report-page").forEach(p=>p.classList.remove("sr-print-target"))};
 window.addEventListener("afterprint",clearPrint,{once:true});
}
async function loadReportLibrary(url){
 const ready=url.includes("html2canvas")?()=>!!window.html2canvas:()=>!!window.jspdf;
 if(ready())return;
 const key=url.includes("html2canvas")?"__srHtml2CanvasPromise":"__srJsPdfPromise";
 if(!window[key])window[key]=new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=url;s.onload=resolve;s.onerror=()=>reject(new Error("بارگذاری ابزار ساخت فایل ناموفق بود."));document.head.appendChild(s)});
 await window[key];
}
async function blobBase64(blob){return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(",")[1]||"");reader.onerror=reject;reader.readAsDataURL(blob)})}
async function exportReportFile(index,format,button){
 const page=[...document.querySelectorAll(".sr-report-page")].find(x=>x.dataset.reportPage===String(index));if(!page)return;
 const old=button.textContent;button.disabled=true;button.textContent="در حال آماده‌سازی فایل...";
 let exportHost=null;
 try{
  await loadReportLibrary("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
  // خروجی مستقل با عرض ثابت متناسب با برگه A4 افقی؛ از باریک بودن صفحه موبایل تأثیر نمی‌گیرد.
  exportHost=document.createElement("div");
  exportHost.style.cssText="position:fixed;left:-12000px;top:0;width:1120px;background:#fff;z-index:-1;direction:rtl;box-sizing:border-box;padding:18px;font-family:Tahoma,Arial,sans-serif;color:#172b42";
  const clone=page.cloneNode(true);
  clone.style.cssText="display:block!important;visibility:visible!important;position:relative!important;width:1084px!important;max-width:none!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;box-sizing:border-box!important;margin:0!important;padding:12px!important;border:2px solid #8aa3bf!important;border-radius:8px!important;box-shadow:none!important;background:#fff!important;transform:none!important;break-inside:avoid!important";
  clone.querySelectorAll(".sr-screen-actions").forEach(x=>x.remove());
  clone.querySelectorAll(".sr-school-head").forEach(x=>{x.style.padding="5px";x.style.marginBottom="5px";x.style.lineHeight="1.2"});
  clone.querySelectorAll(".sr-school-head h2").forEach(x=>x.style.fontSize="19px");
  clone.querySelectorAll(".sr-ministry").forEach(x=>x.style.fontSize="14px");
  clone.querySelectorAll(".sr-school-sub").forEach(x=>x.style.fontSize="11px");
  clone.querySelectorAll(".sr-student-meta").forEach(x=>{x.style.gap="4px";x.style.margin="5px 0";x.style.gridTemplateColumns="repeat(2,minmax(0,1fr))"});
  clone.querySelectorAll(".sr-student-meta span").forEach(x=>{x.style.fontSize="11px";x.style.padding="4px"});
  clone.querySelectorAll(".sr-term-title").forEach(x=>{x.style.fontSize="15px";x.style.margin="5px 0"});
  clone.querySelectorAll(".sr-grade-table th,.sr-grade-table td").forEach(x=>{x.style.fontSize="11px";x.style.padding="5px 6px";x.style.lineHeight="1.2"});
  clone.querySelectorAll(".sr-signature").forEach(x=>{x.style.marginTop="9px";x.style.paddingTop="6px";x.style.gap="8px"});
  clone.querySelectorAll(".sr-signature div").forEach(x=>x.style.fontSize="10px");
  clone.querySelectorAll(".sr-stamp").forEach(x=>{x.style.width="75px";x.style.height="55px";x.style.maxWidth="75px"});
  exportHost.appendChild(clone);document.body.appendChild(exportHost);
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const canvas=await html2canvas(clone,{scale:1.5,backgroundColor:"#ffffff",useCORS:true,scrollX:0,scrollY:0,width:1120,windowWidth:1120});
  let blob,name,mime;
  if(format==="png"){blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("ساخت تصویر ناموفق بود.")),"image/png"));name="کارنامه-"+index+".png";mime="image/png"}
  else{await loadReportLibrary("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");const {jsPDF}=window.jspdf;const pdf=new jsPDF({orientation:"landscape",unit:"mm",format:"a4",compress:true});const image=canvas.toDataURL("image/jpeg",0.94),maxW=287,maxH=200,scale=Math.min(maxW/canvas.width,maxH/canvas.height),w=canvas.width*scale,h=canvas.height*scale;pdf.addImage(image,"JPEG",(297-w)/2,(210-h)/2,w,h,"","FAST");blob=pdf.output("blob");name="کارنامه-"+index+".pdf";mime="application/pdf"}
  if(!blob)throw new Error("ساخت فایل انجام نشد.");
  if(window.AndroidReportBridge&&typeof window.AndroidReportBridge.saveBase64File==="function"){
   const accepted=window.AndroidReportBridge.saveBase64File(await blobBase64(blob),name,mime);if(!accepted)throw new Error("ارسال فایل به انتخاب‌گر ذخیره گوشی ناموفق بود.");
   button.textContent="در انتظار انتخاب محل ذخیره...";
   await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{delete window.onAndroidReportSaveResult;reject(new Error("پاسخی از انتخاب‌گر ذخیره دریافت نشد."))},120000);window.onAndroidReportSaveResult=(ok,message)=>{clearTimeout(timer);delete window.onAndroidReportSaveResult;if(ok)resolve(message);else reject(new Error(message||"ذخیره لغو یا ناموفق شد."))}});
   page.querySelector(".sr-screen-actions")?.remove();button.textContent="ذخیره شد";return;
  }
  if(window.showSaveFilePicker){const handle=await window.showSaveFilePicker({suggestedName:name,types:[{description:format==="pdf"?"PDF":"تصویر PNG",accept:{[mime]:[format==="pdf"?".pdf":".png"]}}]});const writable=await handle.createWritable();await writable.write(blob);await writable.close();page.querySelector(".sr-screen-actions")?.remove();button.textContent="ذخیره شد";return}
  const file=new File([blob],name,{type:mime});if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){await navigator.share({files:[file],title:"ذخیره کارنامه"});page.querySelector(".sr-screen-actions")?.remove();button.textContent="ذخیره شد";return}
  const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=name;link.style.display="none";document.body.appendChild(link);link.click();link.remove();page.querySelector(".sr-screen-actions")?.remove();button.textContent="درخواست دانلود ارسال شد";setTimeout(()=>URL.revokeObjectURL(url),120000);
 }catch(e){console.error(e);alert("ذخیره کارنامه انجام نشد: "+(e.message||"خطای ناشناخته"))}
 finally{if(exportHost)exportHost.remove();button.disabled=false;if(button.textContent==="در حال آماده‌سازی فایل..."||button.textContent==="در انتظار انتخاب محل ذخیره...")button.textContent=old}
}
function setup(){css();teacherSetup();const grid=$("portalMenu")?.querySelector(".portalGrid");if(grid&&!grid.querySelector('[data-student-report],button[onclick*="studentReport"]')){const b=document.createElement("button");b.type="button";b.dataset.studentReport="1";b.innerHTML="<span class='menu-icon'>📋</span>کارنامه دانش‌آموز";b.onclick=studentEntry;grid.appendChild(b)}}
const mo=new MutationObserver(setup);mo.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});setInterval(setup,1200);
const previous=window.openSection;if(typeof previous==="function")window.openSection=function(which){if(which==="studentReport"){studentEntry();return}return previous.apply(this,arguments)};
window.openStudentReport=studentEntry;
})();
