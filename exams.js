// نسخه مدیریت آزمون: نمایش جزئیات پاسخ‌ها، تصحیح دستی و دسته‌بندی پایه‌ها
(function(){
const el=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let cache=[],edit=null,exam=null,answers=[],pos=0,name="";
const EXAM_PROGRESS_KEY="school_online_exam_progress_v1";
function saveExamProgress(phase){
 if(!exam)return;
 try{localStorage.setItem(EXAM_PROGRESS_KEY,JSON.stringify({exam_id:exam.id,grade:Number(selectedGrade)||2,answers,pos,name,phase:phase||"questions",saved_at:Date.now()}))}catch(e){console.warn("Exam progress could not be saved:",e)}
}
async function hashExamPassword(value){const bytes=new TextEncoder().encode(String(value));const digest=await crypto.subtle.digest("SHA-256",bytes);return Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,"0")).join("")}
function clearExamProgress(){try{localStorage.removeItem(EXAM_PROGRESS_KEY)}catch(_){}}
function showStudentNameForm(){
 const input=el("portalContent");
 input.classList.remove("hidden");
 input.innerHTML=css+'<article class="excard"><h2>'+esc(exam.title)+'</h2><p>نام و نام خانوادگی را وارد کن.</p><input id="exStudent" class="exfield" placeholder="نام دانش‌آموز" maxlength="80"><button class="exbtn" onclick="startExamQuestions()">شروع آزمون</button></article>';
 if(name)el("exStudent").value=name;
}
async function resumeSavedExam(){
 let saved;
 try{saved=JSON.parse(localStorage.getItem(EXAM_PROGRESS_KEY)||"null")}catch(_){clearExamProgress();return}
 if(!saved||!saved.exam_id)return;
 try{
  const r=await db.from("school_exams").select("id,title,exam_date,exam_time,duration_minutes,is_active,questions,password_hash").eq("id",saved.exam_id).eq("is_active",true).single();
  if(r.error||!r.data){clearExamProgress();return}
  const unlockKey="school_exam_unlocked_"+r.data.id;
  if(sessionStorage.getItem(unlockKey)!=="1"){const entered=prompt("برای ادامه آزمون «"+r.data.title+"» رمز اختصاصی را وارد کن:");if(entered===null)return;const supplied=await hashExamPassword(entered);if(!r.data.password_hash||supplied!==r.data.password_hash){alert("رمز عبور آزمون نادرست است.");return}sessionStorage.setItem(unlockKey,"1")}
  exam=r.data;
  if(!Array.isArray(exam.questions)||!exam.questions.length){clearExamProgress();return}
  answers=Array.isArray(saved.answers)&&saved.answers.length===exam.questions.length?saved.answers.map((v,i)=>Number.isInteger(v)&&v>=0&&v<exam.questions[i].options.length?v:null):Array(exam.questions.length).fill(null);
  pos=Math.max(0,Math.min(exam.questions.length-1,Number(saved.pos)||0));
  name=String(saved.name||"");
  if(Number(saved.grade)>=1&&Number(saved.grade)<=6)selectedGrade=Number(saved.grade);
  el("portal")?.classList.remove("hidden");
  el("home")?.classList.add("hidden");
  el("portalMenu")?.classList.add("hidden");
  el("portalContent")?.classList.remove("hidden");
  if(name&&saved.phase!=="name"){render();}else{showStudentNameForm()}
 }catch(e){console.warn("Could not resume student exam:",e)}
}
const css="<style>.excard{background:#f2f8ff;border:1px solid #d6e6fa;border-radius:16px;padding:16px;margin:12px 0}.exopt{display:block;width:100%;text-align:right;margin:9px 0;padding:14px;border:2px solid #cbd5e1;border-radius:12px;font:inherit;font-weight:600;transition:transform .15s,box-shadow .15s;box-shadow:0 2px 5px #00000010}.exopt:active{transform:scale(.99)}.exopt.sel{border:3px solid #1d4ed8!important;background:#1d4ed8!important;color:#fff!important;box-shadow:0 0 0 3px #bfdbfe}.exbtn{background:linear-gradient(120deg,#2563eb,#0d9488);color:white;border:0;border-radius:10px;padding:11px 17px;font:inherit}.exfield{display:block;width:95%;max-width:700px;padding:11px;margin:8px 0;border:1px solid #ccd;border-radius:9px;font:inherit}.online-report-table{width:100%;border-collapse:collapse;text-align:center;min-width:650px}.online-report-table th,.online-report-table td{border:1px solid #d6e2f0;padding:8px}.online-report-table th{background:#e7f0ff}.online-report-wrap{overflow-x:auto}.online-report-wrap{overflow-x:auto}.exam-list-grid{display:flex;flex-direction:column;gap:9px;margin:14px 0}.exam-list-card{box-sizing:border-box;width:100%;min-width:0;margin:0;padding:10px 13px;border-radius:11px;background:linear-gradient(100deg,#fff,#f2f7ff);border:1px solid #d7e5f6;box-shadow:0 2px 8px #244a7710;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:'title date' 'meta button';align-items:center;column-gap:12px;row-gap:3px}.exam-list-card h3{grid-area:title;font-size:16px;line-height:1.6;margin:0;color:#234878;overflow-wrap:anywhere}.exam-list-date{grid-area:date;display:inline-block;background:#e6f0ff;color:#24558d;border-radius:8px;padding:3px 9px;font-size:12px;font-weight:bold;white-space:nowrap}.exam-list-meta{grid-area:meta;font-size:12px;line-height:1.7;color:#64748b;margin:0}.exam-list-card .exbtn{grid-area:button;margin:0;padding:6px 12px;min-height:38px;font-size:14px;white-space:nowrap}@media(max-width:520px){.exam-list-card{padding:9px 10px;column-gap:7px}.exam-list-card h3{font-size:14px}.exam-list-date{font-size:11px;padding:2px 6px}.exam-list-meta{font-size:11px}.exam-list-card .exbtn{font-size:12px;padding:5px 8px;min-height:34px}}</style>";
function setup(){
 const grid=document.querySelector("#portalMenu .portalGrid");
 if(grid&&!el("examsMenu")){const b=document.createElement("button");b.id="examsMenu";b.innerHTML='<span class="menu-icon">📝</span>آزمون‌ها';b.onclick=()=>openSection("exams");const schedule=grid.querySelector('button[onclick*="schedule"]');const teacher=grid.querySelector('button[onclick*="showTeacher"]');if(schedule){grid.insertBefore(b,schedule);if(teacher)grid.insertBefore(schedule,teacher);else grid.appendChild(schedule)}else grid.insertBefore(b,grid.lastElementChild)}
 const t=el("teacherData");
 if(t&&!el("examAdmin")){const s=document.createElement("section");s.id="examAdmin";s.innerHTML='<hr><h3>📝 مدیریت آزمون آنلاین</h3><p>کد آزمون JSON شامل سؤال‌ها، گزینه‌ها و پاسخ صحیح را وارد کن.</p><select id="exGrade" class="exfield"><option value="1">پایه اول</option><option value="2">پایه دوم</option><option value="3">پایه سوم</option><option value="4">پایه چهارم</option><option value="5">پایه پنجم</option><option value="6">پایه ششم</option></select><input id="exTitle" class="exfield" placeholder="عنوان آزمون"><button type="button" id="exPasswordToggle" class="exbtn" style="display:block;margin:12px 0;background:#7c3aed">🔐 تنظیم رمز ورود آزمون</button><div id="exPasswordPanel" style="display:none;padding:12px;margin:8px 0;background:#f5f0ff;border:1px solid #c4b5fd;border-radius:10px"><label style="display:block">رمز اختصاصی ورود به آزمون<input id="exPassword" class="exfield" type="password" autocomplete="new-password" placeholder="رمز دلخواه (حداقل ۴ نویسه)"><small>برای آزمون جدید رمز حداقل ۴ نویسه وارد کن. در ویرایش، برای حفظ رمز قبلی خالی بگذار.</small></label></div><div style="display:block;margin:14px 0;padding:14px;background:#eef6ff;border:2px solid #8bb9e8;border-radius:12px"><label for="exDate" style="display:block;font-weight:bold">📅 تاریخ آزمون</label><input id="exDate" class="exfield" type="date" data-native-date-picker="true" required style="display:block!important;visibility:visible!important;opacity:1!important;position:relative!important;width:95%!important;min-height:56px!important;background:white!important;border:2px solid #1769aa!important;font-size:18px!important;padding:12px!important;z-index:2"><button type="button" id="exDateBtn" class="exbtn" style="display:block!important;visibility:visible!important;width:100%;max-width:360px;margin:10px 0;background:#075eaa;font-weight:bold">🗓️ باز کردن تقویم و انتخاب تاریخ</button><small style="display:block;color:#365879">با زدن دکمه، تقویم شمسی باز می‌شود.</small></div><label>ساعت شروع آزمون<input id="exTime" class="exfield" type="time" value="08:00"></label><label>مدت آزمون<select id="exDuration" class="exfield"><option value="15">۱۵ دقیقه</option><option value="20">۲۰ دقیقه</option><option value="30" selected>۳۰ دقیقه</option><option value="45">۴۵ دقیقه</option><option value="60">۱ ساعت</option><option value="90">۱ ساعت و ۳۰ دقیقه</option><option value="120">۲ ساعت</option></select></label><label>وضعیت آزمون<select id="exActive" class="exfield"><option value="true" selected>فعال</option><option value="false">غیرفعال</option></select></label><textarea id="exCode" class="exfield" rows="8" placeholder="کد آزمون را اینجا بچسبان"></textarea><button id="exSave" class="exbtn">انتشار آزمون</button> <button id="exCancel" style="display:none">لغو ویرایش</button><p id="exMsg"></p><div id="exList"></div><div id="exReports"></div>';t.appendChild(s);el("exSave").type="button";el("exSave").onclick=null;el("exCancel").onclick=reset;el("exDateBtn").onclick=e=>{e.preventDefault();e.stopPropagation();const d=el("exDate");if(typeof d.showPicker==="function"){try{d.showPicker()}catch(_){d.focus();d.click()}}else{d.focus();d.click()}}}
}
// اطمینان از وجود کنترل رمز در همه نسخه‌های فرم آزمون، حتی فرم‌های قدیمی.
 const admin=el("examAdmin");
 if(admin){
  let toggle=el("exPasswordToggle"),panel=el("exPasswordPanel"),password=el("exPassword");
  if(!toggle){toggle=document.createElement("button");toggle.type="button";toggle.id="exPasswordToggle";toggle.className="exbtn";toggle.textContent="🔐 تنظیم رمز ورود این آزمون";toggle.style.cssText="display:block!important;visibility:visible!important;opacity:1!important;width:100%;margin:14px 0;background:#6d28d9!important;color:#fff!important;font-weight:bold;min-height:48px";const title=el("exTitle");if(title&&title.parentNode)title.insertAdjacentElement("afterend",toggle);else admin.insertBefore(toggle,admin.firstChild)}
  else toggle.style.cssText+=";display:block!important;visibility:visible!important;opacity:1!important;width:100%;min-height:48px;background:#6d28d9!important;color:#fff!important;font-weight:bold";
  if(!panel){panel=document.createElement("div");panel.id="exPasswordPanel";panel.style.cssText="display:block!important;padding:14px;margin:8px 0;background:#f5f0ff;border:2px solid #a78bfa;border-radius:12px";const date=el("exDate");if(date&&date.parentNode)date.parentNode.insertBefore(panel,date.parentNode);else toggle.insertAdjacentElement("afterend",panel)}
  if(!password){password=document.createElement("input");password.id="exPassword";password.type="password";password.className="exfield";password.autocomplete="new-password";password.placeholder="رمز دلخواه (حداقل ۴ نویسه)";const label=document.createElement("label");label.textContent="رمز اختصاصی ورود به آزمون";label.style.display="block";label.appendChild(password);const hint=document.createElement("small");hint.textContent="برای آزمون جدید رمز حداقل ۴ نویسه وارد کن. هنگام ویرایش، برای حفظ رمز قبلی خالی بگذار.";panel.append(label,hint)}
  if(!panel.contains(password)){const label=document.createElement("label");label.textContent="رمز اختصاصی ورود به آزمون";label.style.display="block";label.appendChild(password);panel.appendChild(label)}
  panel.style.display="block";
  toggle.textContent="🔐 تنظیم رمز ورود این آزمون";
 }
 if(!window.__examPasswordToggleBound){window.__examPasswordToggleBound=true;document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#exPasswordToggle");if(!b)return;e.preventDefault();const p=el("exPasswordPanel");if(!p)return;const opening=p.style.display==="none"||!p.style.display;p.style.display=opening?"block":"none";b.textContent=opening?"🔒 بستن تنظیم رمز":"🔐 تنظیم رمز ورود آزمون";if(opening)el("exPassword")?.focus()})}
 if(!window.__examPublishClickBound){window.__examPublishClickBound=true;document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#exSave");if(!b)return;e.preventDefault();e.stopImmediatePropagation();save()},true)}
function parse(raw){const o=JSON.parse(raw);if(!Array.isArray(o.questions)||!o.questions.length)throw Error("آرایه questions پیدا نشد");const all=o.questions.map((q,i)=>{const text=String(q.question||q.text||"").trim(),opts=q.options,ans=Number(q.answer);if(!text||!Array.isArray(opts)||opts.length<2||opts.length>6||!Number.isInteger(ans)||ans<0||ans>=opts.length)throw Error("ساختار سؤال "+(i+1)+" نادرست است");return {question:text,options:opts.map(String),answer:ans}});return {questions:all.map(q=>({question:q.question,options:q.options})),key:all.map(q=>q.answer)}}
async function save(){
 let msg=el("exMsg");
 const say=s=>{msg=el("exMsg")||msg;if(msg)msg.textContent=s};
 try{
  say("در حال بررسی و انتشار آزمون...");
  if(typeof db==="undefined"||!db){say("اتصال پایگاه داده برقرار نیست؛ صفحه را تازه‌سازی و دوباره وارد پنل آموزگار شو.");return}
  const ids=["exGrade","exTitle","exPassword","exDate","exTime","exDuration","exActive","exCode"];
  const fields={};
  for(const id of ids){fields[id]=el(id);if(!fields[id])throw Error("فیلد «"+id+"» در فرم پیدا نشد. صفحه را تازه‌سازی کن؛ اگر ادامه داشت، از همین پیام عکس بفرست.")}
  const grade=fields.exGrade.value;
  const title=fields.exTitle.value.trim();
  const date=fields.exDate.value;
  const time=fields.exTime.value;
  const duration=Number(fields.exDuration.value);
  const active=fields.exActive.value==="true";
  const raw=fields.exCode.value.trim();
  const password=fields.exPassword.value;
  if(!edit&&password.length<4){say("برای آزمون جدید یک رمز حداقل ۴ نویسه‌ای تعیین کن.");return}
  if(password&&password.length<4){say("رمز آزمون باید حداقل ۴ نویسه باشد.");return}
  if(!title||!date||!time||!duration||!raw){say("عنوان، تاریخ، ساعت شروع، مدت آزمون و کد را کامل کن.");return}
  let p;try{p=parse(raw)}catch(e){say("کد JSON معتبر نیست: "+e.message);return}
  const row={grade:Number(grade),title,exam_date:date,exam_time:time,duration_minutes:duration,is_active:active,questions:p.questions};
  if(password)row.password_hash=await hashExamPassword(password);
  let r;
  if(edit){
   r=await db.from("school_exams").update(row).eq("id",edit);
   if(!r.error)r=await db.from("school_exam_keys").upsert({exam_id:edit,answer_key:p.key},{onConflict:"exam_id"});
  }else{
   r=await db.from("school_exams").insert(row).select("id").single();
   if(!r.error){const examId=r.data?.id;if(!examId)throw Error("شناسه آزمون پس از ذخیره دریافت نشد.");r=await db.from("school_exam_keys").insert({exam_id:examId,answer_key:p.key})}
  }
  if(r?.error){say("انتشار انجام نشد: "+r.error.message);return}
  say("آزمون با موفقیت منتشر شد.");reset();await loadAdmin();
 }catch(e){console.error("Exam publish failed:",e);say("خطا هنگام انتشار: "+(e?.message||String(e)))}
}
function reset(){edit=null;if(el("exTitle"))el("exTitle").value="";if(el("exPassword")){el("exPassword").value="";el("exPassword").placeholder="رمز دلخواه (حداقل ۴ نویسه)";}if(el("exPasswordPanel"))el("exPasswordPanel").style.display="none";if(el("exPasswordToggle"))el("exPasswordToggle").textContent="🔐 تنظیم رمز ورود آزمون";if(el("exDate")){el("exDate").value="";el("exDate").dispatchEvent(new Event("change"));}if(el("exTime"))el("exTime").value="08:00";if(el("exDuration"))el("exDuration").value="30";if(el("exActive"))el("exActive").value="true";if(el("exCode"))el("exCode").value="";if(el("exSave"))el("exSave").textContent="انتشار آزمون";if(el("exCancel"))el("exCancel").style.display="none"}
async function loadAdmin(){
 if(!db||!el("exList"))return;
 const r=await db.from("school_exams").select("id,grade,title,exam_date,exam_time,duration_minutes,is_active,questions").order("exam_date",{ascending:false});
 if(r.error){el("exList").textContent="دریافت آزمون‌های منتشرشده ناموفق بود: "+r.error.message;return}
 cache=r.data||[];
 const grades=["اول","دوم","سوم","چهارم","پنجم","ششم"];
 let html="<h4>آزمون‌های منتشرشده به تفکیک پایه</h4>";
 for(let g=1;g<=6;g++){
  const items=cache.filter(x=>Number(x.grade)===g);
  html+='<details class="excard" '+(items.length?'':'')+'><summary style="cursor:pointer;font-weight:bold">پایه '+grades[g-1]+' ('+items.length+' آزمون)</summary>';
  html+=items.length?items.map(x=>'<article class="excard"><b>'+esc(x.title)+'</b><p>'+new Date(x.exam_date+"T12:00:00").toLocaleDateString("fa-IR")+' · ساعت '+(x.exam_time||'08:00')+' · مدت '+(x.duration_minutes||30)+' دقیقه · '+(x.questions||[]).length+' سؤال · وضعیت: '+(x.is_active===false?"غیرفعال":"فعال")+'</p><button onclick="toggleOnlineExam('+x.id+')">تغییر وضعیت</button> <button onclick="editOnlineExam('+x.id+')">ویرایش</button> <button onclick="deleteOnlineExam('+x.id+')">حذف</button> <button onclick="showExamReports('+x.id+')">پاسخ‌ها و تصحیح</button></article>').join(""):"<p>برای این پایه آزمونی منتشر نشده است.</p>";
  html+="</details>";
 }
 el("exList").innerHTML=html;
}
window.editOnlineExam=async id=>{const x=cache.find(z=>z.id===id),r=await db.from("school_exam_keys").select("answer_key").eq("exam_id",id).single();if(r.error){el("exMsg").textContent="دریافت پاسخ‌نامه ناموفق بود.";return}edit=id;el("exPasswordPanel").style.display="block";el("exPasswordToggle").textContent="🔒 بستن تنظیم رمز";el("exPassword").value="";el("exPassword").placeholder="برای حفظ رمز قبلی خالی بگذار؛ برای تغییر رمز، رمز جدید وارد کن";el("exGrade").value=x.grade;el("exTitle").value=x.title;el("exDate").value=x.exam_date;el("exDate").dispatchEvent(new Event("change"));el("exTime").value=x.exam_time||"08:00";el("exDuration").value=String(x.duration_minutes||30);el("exActive").value=x.is_active===false?"false":"true";el("exCode").value=JSON.stringify({version:1,questions:x.questions.map((q,i)=>({question:q.question,options:q.options,answer:r.data.answer_key[i]}))},null,2);el("exSave").textContent="ذخیره ویرایش";el("exCancel").style.display="inline-block"};
window.toggleOnlineExam=async id=>{const x=cache.find(z=>z.id===id);if(!x)return;const active=x.is_active===false;const r=await db.from("school_exams").update({is_active:active}).eq("id",id);if(r.error){el("exMsg").textContent="تغییر وضعیت انجام نشد: "+r.error.message;return}el("exMsg").textContent=active?"آزمون فعال شد.":"آزمون غیرفعال شد.";loadAdmin()};
window.deleteOnlineExam=async id=>{if(confirm("آزمون و کارنامه‌های آن حذف شوند؟")){const r=await db.from("school_exams").delete().eq("id",id);el("exMsg").textContent=r.error?"حذف ناموفق بود":"آزمون حذف شد";loadAdmin()}};
window.loadOnlineExamReports=async()=>{
 const box=el("onlineExamReports");if(!box)return;
 if(!el("examGradeFolderStyles")){const st=document.createElement("style");st.id="examGradeFolderStyles";st.textContent=".exam-grade-folder{border:1px solid #bfd2eb!important;border-radius:16px!important;margin:13px 0!important;padding:0!important;overflow:hidden;background:#f8fbff!important;box-shadow:0 4px 13px #244a7710}.exam-grade-folder>summary{list-style:none;display:flex;align-items:center;gap:12px;padding:15px 13px;cursor:pointer;background:linear-gradient(110deg,#eaf3ff,#f7faff);color:#214878;font-weight:800;font-size:18px}.exam-grade-folder>summary::-webkit-details-marker{display:none}.exam-grade-folder>summary:before{content:'📁';font-size:27px}.exam-grade-folder[open]>summary:before{content:'📂'}.exam-grade-count{margin-right:auto;background:#d7e9ff;color:#24558d;border-radius:20px;padding:3px 10px;font-size:13px;white-space:nowrap}.exam-grade-content{padding:9px}.exam-grade-content>.excard{margin:9px 0!important}.exam-grade-content>p{padding:8px 12px;color:#64748b}";document.head.appendChild(st)}
 box.innerHTML="<p>در حال دریافت نتایج آزمون‌ها به تفکیک پوشه‌های پایه...</p>";
 try{
  const subRes=await db.from("school_exam_submissions")
   .select("id,exam_id,student_name,answers,score,correct_answers,wrong_answers,manual_grading,manager_grade_type,manager_score,manager_description,created_at")
   .order("created_at",{ascending:false});
  if(subRes.error)throw subRes.error;
  const submissions=subRes.data||[];
  if(!submissions.length){box.innerHTML="<p>هنوز نتیجه‌ای از آزمون‌های آنلاین ثبت نشده است.</p>";return}
  const examIds=[...new Set(submissions.map(x=>x.exam_id).filter(Boolean))];
  const [examRes,keyRes]=await Promise.all([
   db.from("school_exams").select("id,grade,title,questions").in("id",examIds),
   db.from("school_exam_keys").select("exam_id,answer_key").in("exam_id",examIds)
  ]);
  if(examRes.error)throw examRes.error;
  if(keyRes.error)throw keyRes.error;
  const examsById={};(examRes.data||[]).forEach(x=>examsById[String(x.id)]=x);
  const keysById={};(keyRes.data||[]).forEach(x=>keysById[String(x.exam_id)]=Array.isArray(x.answer_key)?x.answer_key:[]);
  const gradeNames=["اول","دوم","سوم","چهارم","پنجم","ششم"];
  let html='<div class="exam-results-groups">';
  for(let grade=1;grade<=6;grade++){
   const gradeSubs=submissions.filter(x=>Number(examsById[String(x.exam_id)]?.grade)===grade);
   const examIdsForGrade=[...new Set(gradeSubs.map(x=>String(x.exam_id)))];
   html+='<details class="exam-grade-folder"><summary>پوشه پایه '+gradeNames[grade-1]+'<span class="exam-grade-count">'+gradeSubs.length+' نتیجه آزمون</span></summary><div class="exam-grade-content">';
   if(!gradeSubs.length){html+='<p>هنوز نتیجه‌ای برای این پایه ثبت نشده است.</p></div></details>';continue}
   for(const examId of examIdsForGrade){
    const ex=examsById[examId], rows=gradeSubs.filter(x=>String(x.exam_id)===examId), qs=Array.isArray(ex?.questions)?ex.questions:[], key=keysById[examId]||[];
    html+='<details class="excard"><summary style="cursor:pointer;font-weight:bold">'+esc(ex?.title||"آزمون")+' — '+rows.length+' دانش‌آموز</summary>';
    for(const x of rows){
     const ans=Array.isArray(x.answers)?x.answers:[], manual=Array.isArray(x.manual_grading)?x.manual_grading:null;
     const gradeText=x.manager_grade_type==="descriptive"?(x.manager_description||"ثبت نشده"):(x.manager_score!==null&&x.manager_score!==undefined?x.manager_score+" از ۲۰":"ثبت نشده");
     html+='<details class="excard"><summary style="cursor:pointer">'+esc(x.student_name)+' | نمره خودکار: '+esc(x.score??"—")+'/۲۰ | نمره نهایی مدیر: '+esc(gradeText)+' | '+new Date(x.created_at).toLocaleString("fa-IR")+'</summary>';
     html+='<p>پاسخ دانش‌آموز، متن کامل هر سؤال، پاسخ‌نامه و وضعیت تصحیح در ادامه آمده است.</p>';
     html+='<section class="excard"><h4>نمره نهایی مدیر</h4><label>نوع نمره<select id="mgt_'+x.id+'" class="exfield" onchange="toggleManagerGradeFields('+x.id+')"><option value="numeric" '+(x.manager_grade_type!=="descriptive"?'selected':'')+'>کمی از ۲۰</option><option value="descriptive" '+(x.manager_grade_type==="descriptive"?'selected':'')+'>توصیفی</option></select></label><div id="mgnbox_'+x.id+'" '+(x.manager_grade_type==="descriptive"?'style="display:none"':'')+'><label>نمره عددی<input id="mgn_'+x.id+'" class="exfield" type="number" min="0" max="20" step="0.25" value="'+(x.manager_score??'')+'" placeholder="مثلاً ۱۸"></label></div><div id="mgdbox_'+x.id+'" '+(x.manager_grade_type==="descriptive"?'':'style="display:none"')+'><label>ارزشیابی توصیفی<select id="mgd_'+x.id+'" class="exfield"><option value="">انتخاب کنید</option>'+['خیلی خوب','خوب','قابل قبول','نیازمند تلاش بیشتر'].map(v=>'<option value="'+v+'" '+(x.manager_description===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label></div><button type="button" class="exbtn" onclick="saveManagerExamGrade('+x.id+')">ثبت نمره نهایی مدیر</button><p id="mgrmsg_'+x.id+'"></p></section>';
     html+='<div class="online-report-wrap"><table class="online-report-table"><thead><tr><th>شماره و متن کامل سؤال و گزینه‌ها</th><th>پاسخ دانش‌آموز</th><th>پاسخ صحیح</th><th>تصحیح مدیر</th></tr></thead><tbody>';
     for(let i=0;i<qs.length;i++){
      const q=qs[i]||{},opts=Array.isArray(q.options)?q.options:[],ai=Number.isInteger(ans[i])?ans[i]:null,ki=Number.isInteger(key[i])?key[i]:null;
      const student=ai!==null?opts[ai]:"بدون پاسخ",correct=ki!==null?opts[ki]:"نامشخص";
      const isCorrect=manual&&typeof manual[i]==="boolean"?manual[i]:(ai!==null&&ki!==null&&ai===ki);
      html+='<tr><td style="min-width:220px;text-align:right"><b>'+(i+1)+'. '+esc(q.question||"متن سؤال موجود نیست")+'</b><br><small>'+opts.map((o,j)=>String.fromCharCode(65+j)+') '+esc(o)).join('<br>')+'</small></td><td>'+esc(student)+'</td><td>'+esc(correct)+'</td><td><select id="mg_'+x.id+'_'+i+'" class="exfield" style="min-width:100px"><option value="true" '+(isCorrect?'selected':'')+'>درست</option><option value="false" '+(!isCorrect?'selected':'')+'>غلط</option></select></td></tr>';
     }
     html+='</tbody></table></div><p id="mgmsg_'+x.id+'"></p><button type="button" class="exbtn" onclick="saveManualExamCorrection('+x.id+','+qs.length+')">ذخیره تصحیح همه سؤال‌ها و محاسبه نمره از ۲۰</button></details>';
    }
    html+='</details>';
   }
   html+='</div></details>';
  }
  html+='</div>';
  box.innerHTML=html;
 }catch(e){
  console.error("Online exam results and detailed grading failed:",e);
  box.innerHTML='<p style="color:#b42318">دریافت نتایج آزمون‌ها ناموفق بود: '+esc(e.message||"خطای پایگاه داده")+'</p><p>این پیام خطا مشخص می‌کند کدام دسترسی یا ستون دیتابیس مانع نمایش شده است.</p>';
 }
};
window.updateOnlineExamScore=async id=>{const score=Number(el("oes"+id)?.value);if(!Number.isInteger(score)||score<0||score>20){alert("نمره باید بین صفر تا ۲۰ باشد.");return}const {error}=await db.from("school_exam_submissions").update({score}).eq("id",id);alert(error?"ثبت نمره ناموفق بود: "+error.message:"نمره کارنامه آزمون ثبت شد.");window.loadOnlineExamReports()};
window.deleteOnlineExamSubmission=async id=>{if(!confirm("این کارنامه آزمون حذف شود؟"))return;const {error}=await db.from("school_exam_submissions").delete().eq("id",id);alert(error?"حذف کارنامه ناموفق بود: "+error.message:"کارنامه آزمون حذف شد.");window.loadOnlineExamReports()};
window.showExamReports=async id=>{
 const b=el("exReports");if(!b)return;
 b.innerHTML="<p>در حال دریافت پاسخ‌های دانش‌آموزان و کلید آزمون...</p>";
 try{
  const [examRes,keyRes,subRes]=await Promise.all([
   db.from("school_exams").select("id,title,grade,questions").eq("id",id).single(),
   db.from("school_exam_keys").select("answer_key").eq("exam_id",id).single(),
   db.from("school_exam_submissions").select("id,student_name,answers,score,correct_answers,wrong_answers,manual_grading,created_at").eq("exam_id",id).order("created_at",{ascending:false})
  ]);
  if(examRes.error)throw examRes.error;if(keyRes.error)throw keyRes.error;if(subRes.error)throw subRes.error;
  const ex=examRes.data, key=keyRes.data.answer_key||[], qs=ex.questions||[], rows=subRes.data||[];
  if(!rows.length){b.innerHTML="<h4>پاسخ‌های آزمون: "+esc(ex.title)+"</h4><p>هنوز دانش‌آموزی در این آزمون شرکت نکرده است.</p>";return}
  let html='<h4>پاسخ‌ها و تصحیح آزمون: '+esc(ex.title)+' | پایه '+(["اول","دوم","سوم","چهارم","پنجم","ششم"][Number(ex.grade)-1])+'</h4>';
  for(const x of rows){
   const ans=Array.isArray(x.answers)?x.answers:[];
   const manual=Array.isArray(x.manual_grading)?x.manual_grading:null;
   html+='<details class="excard"><summary style="cursor:pointer;font-weight:bold">'+esc(x.student_name)+' | نمره فعلی: '+x.score+'/20 | '+new Date(x.created_at).toLocaleString("fa-IR")+'</summary>';
   html+='<p>برای هر سؤال، وضعیت پاسخ را بررسی و در صورت نیاز دستی اصلاح کن. نمره خودکار از ۲۰ محاسبه می‌شود؛ نمره نهایی مدیر را نیز می‌توانی عددی یا توصیفی ثبت کنی.</p><div class="excard"><label>نوع نمره نهایی مدیر: <select id="mgt_'+x.id+'" class="exfield" onchange="toggleManagerGradeFields('+x.id+')"><option value="numeric" '+(x.manager_grade_type!=="descriptive"?'selected':'')+'>کمی (از ۲۰)</option><option value="descriptive" '+(x.manager_grade_type==="descriptive"?'selected':'')+'>توصیفی</option></select></label><div id="mgnbox_'+x.id+'" '+(x.manager_grade_type==="descriptive"?'style="display:none"':'')+'><label>نمره عددی مدیر<input id="mgn_'+x.id+'" class="exfield" type="number" min="0" max="20" step="0.25" value="'+(x.manager_score??'')+'" placeholder="مثلاً ۱۸"></label></div><div id="mgdbox_'+x.id+'" '+(x.manager_grade_type==="descriptive"?'':'style="display:none"')+'><label>ارزشیابی توصیفی مدیر<select id="mgd_'+x.id+'" class="exfield"><option value="">انتخاب کنید</option>'+['خیلی خوب','خوب','قابل قبول','نیازمند تلاش بیشتر'].map(v=>'<option '+(x.manager_description===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label></div><button type="button" class="exbtn" onclick="saveManagerExamGrade('+x.id+')">ثبت نمره نهایی مدیر</button><p id="mgrmsg_'+x.id+'"></p></div><div class="online-report-wrap"><table class="online-report-table"><thead><tr><th>سؤال</th><th>پاسخ دانش‌آموز</th><th>پاسخ‌نامه</th><th>تصحیح مدیر</th></tr></thead><tbody>';
   for(let i=0;i<qs.length;i++){
    const q=qs[i]||{}, opts=Array.isArray(q.options)?q.options:[], ai=Number.isInteger(ans[i])?ans[i]:null, ki=Number.isInteger(Number(key[i]))?Number(key[i]):null;
    const student=ai!==null?opts[ai]:"بدون پاسخ", correct=ki!==null?opts[ki]:"نامشخص";
    const isCorrect=manual&&typeof manual[i]==="boolean"?manual[i]:(ai!==null&&ki!==null&&ai===ki);
    html+='<tr><td style="min-width:190px;text-align:right"><b>'+(i+1)+'. '+esc(q.question)+'</b><br><small>'+opts.map((o,j)=>String.fromCharCode(65+j)+') '+esc(o)).join(' | ')+'</small></td><td>'+esc(student)+'</td><td>'+esc(correct)+'</td><td><select id="mg_'+x.id+'_'+i+'" class="exfield" style="min-width:95px"><option value="true" '+(isCorrect?'selected':'')+'>درست</option><option value="false" '+(!isCorrect?'selected':'')+'>غلط</option></select></td></tr>';
   }
   html+='</tbody></table></div><p id="mgmsg_'+x.id+'"></p><button type="button" class="exbtn" onclick="saveManualExamCorrection('+x.id+','+qs.length+')">ذخیره تصحیح و محاسبه نمره</button> <button type="button" onclick="showExamReports('+id+')">تازه‌سازی پاسخ‌ها</button></details>';
  }
  b.innerHTML=html;
 }catch(e){console.error("Detailed exam reports failed:",e);b.textContent="دریافت پاسخ‌ها ناموفق بود: "+(e.message||"خطای پایگاه داده")+"؛ مطمئن شو فایل SQL قابلیت تصحیح دستی اجرا شده باشد."}
};
window.toggleManagerGradeFields=id=>{const type=el("mgt_"+id)?.value; if(el("mgnbox_"+id))el("mgnbox_"+id).style.display=type==="numeric"?"block":"none";if(el("mgdbox_"+id))el("mgdbox_"+id).style.display=type==="descriptive"?"block":"none"};
window.saveManagerExamGrade=async id=>{const type=el("mgt_"+id)?.value;let update={manager_grade_type:type};if(type==="numeric"){const v=el("mgn_"+id)?.value;if(v===""||!Number.isFinite(Number(v))||Number(v)<0||Number(v)>20){alert("نمره عددی باید بین صفر تا ۲۰ باشد.");return}update.manager_score=Number(v);update.manager_description=null}else{const v=el("mgd_"+id)?.value;if(!v){alert("ارزشیابی توصیفی را انتخاب کن.");return}update.manager_description=v;update.manager_score=null}const msg=el("mgrmsg_"+id);if(msg)msg.textContent="در حال ذخیره...";const {error}=await db.from("school_exam_submissions").update(update).eq("id",id);if(msg)msg.textContent=error?"ذخیره ناموفق بود: "+error.message:"نمره نهایی مدیر ثبت شد."};
window.saveManualExamCorrection=async(submissionId,count)=>{
 const marks=[];
 for(let i=0;i<count;i++){const v=el("mg_"+submissionId+"_"+i);if(!v){alert("کنترل تصحیح سؤال "+(i+1)+" پیدا نشد.");return}marks.push(v.value==="true")}
 const correct=marks.filter(Boolean).length,wrong=count-correct,score=count?Math.round(correct/count*20):0;
 const msg=el("mgmsg_"+submissionId);if(msg)msg.textContent="در حال ذخیره تصحیح...";
 const {error}=await db.from("school_exam_submissions").update({manual_grading:marks,score,correct_answers:correct,wrong_answers:wrong}).eq("id",submissionId);
 if(msg)msg.textContent=error?"ذخیره ناموفق بود: "+error.message:"تصحیح ذخیره شد؛ نمره جدید: "+score+" از ۲۰.";
 if(!error)await window.loadOnlineExamReports?.();
};
window.updateExamScore=async id=>{const n=Number(el("es"+id).value);if(!Number.isInteger(n)||n<0||n>20){alert("نمره باید بین صفر تا ۲۰ باشد");return}const r=await db.from("school_exam_submissions").update({score:n}).eq("id",id);alert(r.error?"ویرایش ناموفق بود":"نمره ویرایش شد")};
window.deleteExamReport=async id=>{if(confirm("این کارنامه حذف شود؟")){const r=await db.from("school_exam_submissions").delete().eq("id",id);alert(r.error?"حذف ناموفق بود":"کارنامه حذف شد")}};
async function listStudent(box){
 box.innerHTML=css+"<h2>📝 آزمون‌های پایه "+(selectedGrade===6?"ششم":"دوم")+"</h2><div id='examCards'>در حال دریافت آزمون‌ها...</div>";
 const r=await db.from("school_exams").select("id,grade,title,exam_date,exam_time,duration_minutes,questions").eq("grade",selectedGrade).eq("is_active",true).order("exam_date",{ascending:false});
 const b=el("examCards");
 if(r.error){b.textContent="آزمون‌ها دریافت نشدند؛ آموزگار باید SQL را اجرا کند.";return}
 b.innerHTML=r.data.length?'<div class="exam-list-grid">'+r.data.map(x=>'<article class="exam-list-card"><span class="exam-list-date">📅 '+new Date(x.exam_date+"T12:00:00").toLocaleDateString("fa-IR")+'</span><h3>'+esc(x.title)+'</h3><p class="exam-list-meta">🕒 ساعت '+(x.exam_time||'08:00')+' · مدت '+(x.duration_minutes||30)+' دقیقه<br>📝 '+x.questions.length+' سؤال</p><button class="exbtn" onclick="beginOnlineExam('+x.id+')">شروع آزمون</button></article>').join("")+'</div>':"هنوز آزمونی برای این پایه منتشر نشده است."
}
window.beginOnlineExam=async id=>{
 const box=el("portalContent");box.classList.remove("hidden");box.innerHTML=css+'<article class="excard"><p>در حال دریافت اطلاعات آزمون...</p></article>';
 const r=await db.from("school_exams").select("id,title,exam_date,exam_time,duration_minutes,is_active,questions,password_hash").eq("id",id).eq("is_active",true).single();
 if(r.error||!r.data){box.innerHTML=css+'<article class="excard">آزمون باز نشد. دوباره فهرست آزمون‌ها را بررسی کن.</article>';return}
 const item=r.data;
 box.innerHTML=css+'<article class="excard"><h2>🔐 ورود به آزمون</h2><h3>'+esc(item.title)+'</h3><p>برای ورود، رمز اختصاصی‌ای را که آموزگار برای این آزمون تعیین کرده وارد کن.</p><label for="studentExamPassword">رمز ورود آزمون</label><input id="studentExamPassword" class="exfield" type="password" autocomplete="off" placeholder="رمز آزمون را وارد کن"><p id="studentExamPasswordMsg" role="alert" style="color:#b42318"></p><button type="button" class="exbtn" id="verifyStudentExamPassword">تأیید رمز و ورود به آزمون</button> <button type="button" class="exbtn" style="background:#64748b" onclick="openSection(\'exams\')">بازگشت به فهرست</button></article>';
 const input=el("studentExamPassword"),button=el("verifyStudentExamPassword"),msg=el("studentExamPasswordMsg");
 const verify=async()=>{const entered=input.value;if(!entered){msg.textContent="ابتدا رمز آزمون را وارد کن.";input.focus();return}button.disabled=true;msg.textContent="در حال بررسی رمز...";try{const supplied=await hashExamPassword(entered);if(!item.password_hash||supplied!==item.password_hash){msg.textContent="رمز واردشده نادرست است؛ دوباره تلاش کن.";input.value="";input.focus();return}sessionStorage.setItem("school_exam_unlocked_"+item.id,"1");exam=item;answers=Array(exam.questions.length).fill(null);pos=0;name="";saveExamProgress("name");showStudentNameForm()}catch(e){msg.textContent="بررسی رمز انجام نشد؛ دوباره تلاش کن."}finally{button.disabled=false}};
 button.addEventListener("click",verify);input.addEventListener("keydown",e=>{if(e.key==="Enter")verify()});input.focus();
};
window.startExamQuestions=()=>{name=el("exStudent").value.trim();if(name.length<2){alert("نام را وارد کن");return}saveExamProgress("questions");render()};
function render(){saveExamProgress("questions");const q=exam.questions[pos],labels=["الف","ب","ج","د","هـ","و"],colors=[["#e0f2fe","#0369a1"],["#dcfce7","#15803d"],["#fef3c7","#a16207"],["#fce7f3","#be185d"],["#ede9fe","#6d28d9"],["#ffedd5","#c2410c"]];el("portalContent").classList.remove("hidden");el("portalContent").innerHTML=css+'<article class="excard"><b>سؤال '+(pos+1)+' از '+exam.questions.length+'</b><div style="height:8px;background:#eee;margin:12px 0"><div style="height:8px;width:'+((pos+1)/exam.questions.length*100)+'%;background:#1686c7"></div></div><h3>'+esc(q.question)+'</h3>'+q.options.map((o,i)=>{const selected=answers[pos]===i,c=colors[i%colors.length];return '<button class="exopt '+(selected?"sel":"")+'" style="background:'+(selected?"#1d4ed8":c[0])+'!important;color:'+(selected?"#fff":c[1])+'!important;border-color:'+(selected?"#1d4ed8":c[1])+'!important" onclick="selectExamOption('+i+')">'+labels[i]+') '+esc(o)+'</button>'}).join("")+'<button onclick="prevExamQuestion()" '+(pos===0?"disabled":"")+'>قبلی</button> '+(pos<exam.questions.length-1?'<button class="exbtn" onclick="nextExamQuestion()">سؤال بعدی</button>':'<button class="exbtn" onclick="submitOnlineExam()">ثبت نهایی و کارنامه</button>')+'<button type="button" onclick="exitOnlineExam()" style="display:block;margin:16px auto 0;background:#b91c1c;color:#fff;border:0;border-radius:10px;padding:10px 18px;font:inherit">خروج از آزمون</button></article>'}
window.selectExamOption=i=>{answers[pos]=i;saveExamProgress("questions");render()};window.prevExamQuestion=()=>{if(pos>0){pos--;saveExamProgress("questions");render()}};window.nextExamQuestion=()=>{if(pos<exam.questions.length-1){pos++;saveExamProgress("questions");render()}};window.exitOnlineExam=()=>{if(!confirm("از آزمون خارج شوی؟ پاسخ‌های ثبت‌نشده این نوبت پاک می‌شوند و آزمون ارسال نخواهد شد."))return;clearExamProgress();if(exam?.id)sessionStorage.removeItem("school_exam_unlocked_"+exam.id);exam=null;answers=[];pos=0;name="";openSection("exams")};
window.submitOnlineExam=async()=>{if(answers.some(x=>x===null)){alert("به همه سؤال‌ها پاسخ بده");return}if(!confirm("پاسخ‌ها ثبت نهایی شوند؟"))return;saveExamProgress("submitting");el("portalContent").textContent="در حال تصحیح و ثبت کارنامه...";const r=await db.rpc("submit_school_exam",{p_exam_id:exam.id,p_student_name:name,p_answers:answers});if(r.error){el("portalContent").textContent="ثبت انجام نشد؛ آموزگار باید SQL آزمون را اجرا کند.";return}const x=Array.isArray(r.data)?r.data[0]:r.data;clearExamProgress();el("portalContent").innerHTML=css+'<article class="excard" style="text-align:center"><div style="font-size:42px">🏆</div><h2>کارنامه آزمون</h2><h3>عنوان امتحان: '+esc(exam.title)+'</h3><p>نام دانش‌آموز: '+esc(name)+'</p><p>تاریخ آزمون: '+new Date(exam.exam_date+"T12:00:00").toLocaleDateString("fa-IR")+'</p><strong style="font-size:40px;color:#1677b8">'+x.score+' از ۲۰</strong><p>درست: '+x.correct_answers+' | غلط: '+x.wrong_answers+'</p><button class="exbtn" onclick="openSection(&quot;exams&quot;)">بازگشت</button></article>'};
const original=window.openSection;if(original)window.openSection=async function(which){if(which==="exams"){const b=el("portalContent");b.classList.remove("hidden");await listStudent(b);requestAnimationFrame(()=>b.scrollIntoView({behavior:"smooth",block:"start"}))}else return original(which)};
const login=window.teacherLogin;if(login)window.teacherLogin=async function(){await login();if(!el("teacherData").classList.contains("hidden"))loadAdmin()};
window.setupExamAdmin=setup;window.loadExamAdmin=loadAdmin;
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup);else setup();
setTimeout(resumeSavedExam,0);
})();