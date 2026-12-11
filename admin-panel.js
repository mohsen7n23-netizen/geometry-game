(function(){
"use strict";
const $=id=>document.getElementById(id);
function showManagement(user){
 const root=$("teacherData"),login=$("teacher");
 if(!root||!login||!user)return;
 const role=user.app_metadata?.role;
 if(role!=="admin"){
  root.classList.add("hidden");
  $("adminData")?.classList.add("hidden");
  const msg=$("teacherMsg");
  if(msg)msg.textContent="این حساب دسترسی مدیریت مدرسه ندارد.";
  return;
 }
 $("adminData")?.classList.add("hidden");
 root.classList.remove("hidden");
 login.classList.remove("hidden");
 const msg=$("teacherMsg");
 if(msg)msg.textContent="ورود موفق؛ پنل مدیریت مدرسه فعال است.";
 window.setupExamAdmin?.();
 window.setupPlanAdmin?.();
 window.setupTeacherDashboard?.();
 window.loadExamAdmin?.();
 window.setupTeacherQuickLinks?.();
 Promise.allSettled([window.loadResults?.(),window.loadGradeGameResults?.(),window.loadTeacherPosts?.()]);
}
window.schoolApplyRole=showManagement;
window.teacherLogin=async function(){
 const msg=$("teacherMsg"),email=$("teacherEmail")?.value.trim(),password=$("teacherPassword")?.value;
 if(typeof db==="undefined"||!db){if(msg)msg.textContent="اتصال پایگاه داده برقرار نیست.";return}
 if(!email||!password){if(msg)msg.textContent="ایمیل و رمز مدیر را وارد کن.";return}
 const button=document.querySelector("#teacher button[onclick=\"teacherLogin()\"]");
 if(button){button.disabled=true;button.textContent="در حال ورود..."}
 try{
  const {data,error}=await db.auth.signInWithPassword({email,password});
  if(error)throw error;
  showManagement(data.user);
 }catch(e){
  if(msg)msg.textContent="ورود ناموفق بود: "+(e.message||"اطلاعات ورود را بررسی کن.");
  $("teacherData")?.classList.add("hidden");
 }finally{if(button){button.disabled=false;button.textContent="ورود"}}
};
if(typeof db!=="undefined"&&db?.auth){
 db.auth.onAuthStateChange((event,session)=>setTimeout(()=>{
  if(session?.user)showManagement(session.user);
  else{$("teacherData")?.classList.add("hidden");$("adminData")?.classList.add("hidden")}
 },0));
}
})();