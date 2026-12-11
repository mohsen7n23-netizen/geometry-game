(function(){
"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let adminReady=false;
function ensureAdminPanel(){
 const host=$("teacher");
 if(!host)return null;
 let root=$("adminData");
 if(!root){root=document.createElement("section");root.id="adminData";root.className="card hidden";host.appendChild(root)}
 return root;
}
function adminStyles(){
 if($("adminPanelCss"))return;
 const s=document.createElement("style");s.id="adminPanelCss";s.textContent=`
 #adminData{direction:rtl;text-align:right}#adminData .ad-box{background:#f5f9ff;border:1px solid #d5e3f2;border-radius:15px;padding:14px;margin:12px 0}
 #adminData input{box-sizing:border-box;max-width:100%;padding:11px;border:1px solid #cbd8e8;border-radius:9px;font:inherit;margin:5px 0}
 #adminData button{font:inherit;border:0;border-radius:9px;padding:10px 14px;background:#1769aa;color:white;margin:4px}
 #adminData .ad-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px}
 #adminData .ad-user{background:white;border:1px solid #dce6f0;border-radius:12px;padding:12px;margin:9px 0}
 #adminData .ad-checks{display:flex;gap:18px;flex-wrap:wrap;margin:10px 0}
 #adminData .ad-checks label{display:flex;align-items:center;gap:6px}
 #adminData .ad-checks input{width:auto}
 #adminData .ad-muted{color:#52657b;font-size:13px;line-height:1.8}
 #adminData .ad-danger{background:#b42318}
 `;document.head.appendChild(s);
}
async function invoke(action,payload={}){
 if(typeof db==="undefined"||!db)throw new Error("اتصال پایگاه داده برقرار نیست.");
 const {data,error}=await db.functions.invoke("manage-teachers",{body:{action,...payload}});
 if(error)throw error;
 if(data?.error)throw new Error(data.error);
 return data;
}
function renderAdmin(root){
 adminStyles();
 if(adminReady)return;
 adminReady=true;
 root.innerHTML=`
 <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h2>🛡️ پنل مدیریت مدرسه</h2><button type="button" id="adminLogout">خروج از حساب مدیریت</button></div>
 <p class="ad-muted">در این بخش می‌توانی حساب آموزگاران را تعریف کنی و دسترسی آن‌ها را به پایه دوم یا ششم محدود کنی.</p>
 <section class="ad-box"><h3>➕ تعریف آموزگار جدید</h3>
 <div class="ad-grid"><label>نام و نام خانوادگی<input id="adName" autocomplete="name" placeholder="نام آموزگار"></label><label>ایمیل آموزگار<input id="adEmail" type="email" autocomplete="off" placeholder="teacher@example.com"></label><label>رمز عبور اولیه<input id="adPassword" type="password" autocomplete="new-password" minlength="8" placeholder="حداقل ۸ نویسه"></label></div>
 <div class="ad-checks"><strong>دسترسی به پایه:</strong><label><input type="checkbox" name="adGrade" value="2"> پایه دوم</label><label><input type="checkbox" name="adGrade" value="6"> پایه ششم</label></div>
 <button type="button" id="adCreate">ثبت و ایجاد حساب آموزگار</button><p id="adCreateMsg" role="status" aria-live="polite"></p></section>
 <section class="ad-box"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h3>👩‍🏫 حساب‌های آموزگاران</h3><button type="button" id="adRefresh">به‌روزرسانی فهرست</button></div><div id="adTeachers">در حال آماده‌سازی فهرست...</div></section>
 <button type="button" id="adminLogoutBottom" class="ad-danger">خروج از پنل مدیریت</button>`;
 $("adminLogout").onclick=$("adminLogoutBottom").onclick=async()=>{await db.auth.signOut();root.classList.add("hidden");$("teacherData")?.classList.add("hidden");$("teacherMsg").textContent="از حساب خارج شدید."};
 $("adCreate").onclick=createTeacher;
 $("adRefresh").onclick=loadTeachers;
 loadTeachers();
}
async function createTeacher(){
 const msg=$("adCreateMsg"),btn=$("adCreate");
 const name=$("adName").value.trim(),email=$("adEmail").value.trim(),password=$("adPassword").value;
 const grades=[...document.querySelectorAll('input[name="adGrade"]:checked')].map(x=>Number(x.value));
 if(!name||!email||password.length<8||!grades.length){msg.textContent="نام، ایمیل، رمز حداقل ۸ نویسه و دست‌کم یک پایه را کامل کن.";return}
 btn.disabled=true;msg.textContent="در حال ایجاد حساب امن آموزگار...";
 try{await invoke("create",{email,password,display_name:name,grades});$("adName").value="";$("adEmail").value="";$("adPassword").value="";document.querySelectorAll('input[name="adGrade"]').forEach(x=>x.checked=false);msg.textContent="✅ حساب آموزگار ساخته شد و دسترسی پایه ثبت گردید.";await loadTeachers()}
 catch(e){msg.textContent="ایجاد حساب انجام نشد: "+(e.message||"خطای نامشخص")}
 finally{btn.disabled=false}
}
async function loadTeachers(){
 const box=$("adTeachers");if(!box)return;box.textContent="در حال دریافت حساب‌ها...";
 try{const data=await invoke("list");const users=data.users||[];
  if(!users.length){box.innerHTML="<p>هنوز حساب آموزگاری تعریف نشده است.</p>";return}
  box.innerHTML=users.map(u=>'<article class="ad-user" data-user="'+esc(u.id)+'"><b>'+esc(u.display_name||u.email||"آموزگار")+'</b><div class="ad-muted">'+esc(u.email||"")+' · '+(u.active?"فعال":"غیرفعال")+'</div><div class="ad-checks"><strong>پایه‌های مجاز:</strong><label><input type="checkbox" data-grade="2" '+((u.grades||[]).includes(2)?"checked":"")+'> دوم</label><label><input type="checkbox" data-grade="6" '+((u.grades||[]).includes(6)?"checked":"")+'> ششم</label></div><button type="button" data-save>ذخیره دسترسی</button><button type="button" data-toggle class="ad-danger">'+(u.active?"غیرفعال‌کردن":"فعال‌کردن")+'</button><p class="ad-status" role="status"></p></article>').join("");
  box.querySelectorAll("[data-save]").forEach(b=>b.onclick=async()=>{const card=b.closest("[data-user]"),status=card.querySelector(".ad-status"),grades=[...card.querySelectorAll("[data-grade]:checked")].map(x=>Number(x.dataset.grade));if(!grades.length){status.textContent="حداقل یک پایه انتخاب کن.";return}b.disabled=true;try{await invoke("update",{user_id:card.dataset.user,grades});status.textContent="دسترسی پایه ذخیره شد."}catch(e){status.textContent="خطا: "+e.message}finally{b.disabled=false}});
  box.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=async()=>{const card=b.closest("[data-user]"),status=card.querySelector(".ad-status"),deactivate=b.textContent.includes("غیرفعال");if(!confirm(deactivate?"این حساب آموزگار غیرفعال شود؟":"این حساب آموزگار دوباره فعال شود؟"))return;b.disabled=true;try{await invoke(deactivate?"deactivate":"activate",{user_id:card.dataset.user});status.textContent=deactivate?"حساب غیرفعال شد.":"حساب فعال شد.";await loadTeachers()}catch(e){status.textContent="خطا: "+e.message;b.disabled=false}});
 }catch(e){box.textContent="دریافت فهرست آموزگاران انجام نشد: "+(e.message||"خطای نامشخص")+"؛ ابتدا تابع امن manage-teachers را در Supabase منتشر کن."}
}
function restrictGradeControls(grades){
 const allowed=new Set((grades||[]).map(Number));
 const ids=["postGrade","paGrade","rsGrade","rsFilter","exGrade","srGradeFilter","raGrade","managePostGrade"];
 ids.forEach(id=>{
  const select=$(id);if(!select)return;
  const current=String(select.value);
  [...select.options].forEach(option=>{
   if(["2","6"].includes(option.value)&&!allowed.has(Number(option.value)))option.remove();
  });
  if(["2","6"].includes(current)&&!allowed.has(Number(current))){
   const next=[...select.options].find(o=>allowed.has(Number(o.value)));
   if(next)select.value=next.value;
  }
 });
}
async function applyRole(user){
 const admin=ensureAdminPanel(),teacher=$("teacherData"),msg=$("teacherMsg");
 if(!admin||!teacher||!user)return;
 const role=user.app_metadata?.role;
 if(role==="admin"){
  teacher.classList.add("hidden");admin.classList.remove("hidden");if(msg)msg.textContent="ورود موفق؛ پنل مدیریت فعال است.";
  renderAdmin(admin);return;
 }
 admin.classList.add("hidden");teacher.classList.add("hidden");
 if(role==="teacher"&&user.app_metadata?.active!==false){
  teacher.classList.remove("hidden");if(msg)msg.textContent=grades.length?"ورود موفق؛ پنل آموزگار فعال است.":"برای این حساب هنوز پایه‌ای تعریف نشده است؛ از مدیر بخواه دسترسی پایه را ثبت کند.";
  window.setupExamAdmin?.();window.setupPlanAdmin?.();window.setupTeacherDashboard?.();window.loadExamAdmin?.();window.setupTeacherQuickLinks?.();
  const {data:teacherAccess,error:accessError}=await db.from("school_teacher_access").select("grades,active").eq("user_id",user.id).maybeSingle();
  if(accessError||!teacherAccess||teacherAccess.active!==true){
   if(msg)msg.textContent="برای این حساب دسترسی فعالی ثبت نشده است؛ از مدیر بخواه پایه مجاز را تعیین کند.";
   return;
  }
  const grades=(teacherAccess.grades||[]).map(Number).filter(g=>g===2||g===6);
  window.schoolTeacherGrades=grades;
  restrictGradeControls(grades);
  const teacherRoot=$("teacherData");
  if(teacherRoot&&!teacherRoot.dataset.gradeWatch){
   teacherRoot.dataset.gradeWatch="1";
   const gradeObserver=new MutationObserver(()=>restrictGradeControls(window.schoolTeacherGrades||[]));
   gradeObserver.observe(teacherRoot,{childList:true,subtree:true});
  }
  setTimeout(()=>restrictGradeControls(grades),350);
  await Promise.allSettled([window.loadResults?.(),window.loadGradeGameResults?.(),window.loadTeacherPosts?.()]);
  return;
 }
 if(msg)msg.textContent="این حساب هنوز نقش معتبر مدیریت یا آموزگار ندارد. مدیر اصلی باید نقش حساب را در تنظیمات امن Supabase تعیین کند.";
}
window.schoolApplyRole=applyRole;
window.teacherLogin=async function(){
 const msg=$("teacherMsg"),email=$("teacherEmail")?.value.trim(),password=$("teacherPassword")?.value;
 if(typeof db==="undefined"||!db){if(msg)msg.textContent="اتصال پایگاه داده برقرار نیست.";return}
 if(!email||!password){if(msg)msg.textContent="ایمیل و رمز عبور را وارد کن.";return}
 const button=document.querySelector("#teacher button[onclick=\"teacherLogin()\"]");if(button){button.disabled=true;button.textContent="در حال ورود..."}
 try{const {data,error}=await db.auth.signInWithPassword({email,password});if(error)throw error;await applyRole(data.user)}
 catch(e){if(msg)msg.textContent="ورود ناموفق بود: "+(e.message||"اطلاعات ورود را بررسی کن.");$("adminData")?.classList.add("hidden");$("teacherData")?.classList.add("hidden")}
 finally{if(button){button.disabled=false;button.textContent="ورود"}}
};
if(typeof db!=="undefined"&&db?.auth){
 db.auth.onAuthStateChange((event,session)=>{setTimeout(()=>{if(session?.user)applyRole(session.user);else{$("adminData")?.classList.add("hidden");$("teacherData")?.classList.add("hidden")}},0)});
}
})();