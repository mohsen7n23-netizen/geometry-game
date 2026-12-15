(function(){
"use strict";
const $=id=>document.getElementById(id);
const names=["اول","دوم","سوم","چهارم","پنجم","ششم"];
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date=v=>v?new Date(v).toLocaleString("fa-IR"):"—";
function resultTable(rows,type){
 if(!rows.length)return '<p class="muted">هنوز نتیجه‌ای ثبت نشده است.</p>';
 let html='<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;text-align:center;min-width:650px"><thead><tr><th>نام دانش‌آموز</th><th>عنوان</th><th>نمره از ۲۰</th><th>درست</th><th>غلط</th><th>تاریخ</th><th>عملیات</th></tr></thead><tbody>';
 for(const x of rows){
  const id=type==="game"?"agame"+x.id:"aexam"+x.id;
  html+='<tr><td>'+esc(x.student_name)+'</td><td>'+esc(type==="exam"?(x.exam_title||"آزمون آنلاین"):(x.exam_title||"بازی آموزشی"))+'</td><td><input id="'+id+'" type="number" min="0" max="20" value="'+Number(x.score||0)+'" style="width:65px"></td><td>'+Number(x.correct_answers||0)+'</td><td>'+Number(x.wrong_answers||0)+'</td><td>'+date(x.created_at)+'</td><td><button type="button" onclick="updateActivityScore(\''+type+'\','+x.id+')">ثبت نمره</button> <button type="button" onclick="deleteActivityResult(\''+type+'\','+x.id+')">حذف</button></td></tr>';
 }
 return html+'</tbody></table></div>';
}
let busy=false;
window.setupActivityResults=function(){
 const t=$("activityResultsTable");
 if(t&&!t.dataset.ready){t.dataset.ready="1";t.innerHTML='<p class="muted">نتایج هر پایه در بخش جداگانه نمایش داده می‌شود.</p>'}
};
window.loadActivityResults=async function(){
 const target=$("activityResultsTable");
 if(!target||busy)return;
 if(typeof db==="undefined"||!db){target.textContent="اتصال پایگاه داده برقرار نیست.";return}
 busy=true;target.textContent="در حال دریافت نتایج آزمون‌ها و بازی‌ها...";
 try{
  const [gamesRes,subRes,examRes]=await Promise.all([
   db.from("geometry_results").select("id,grade,student_name,exam_title,score,correct_answers,wrong_answers,created_at").order("created_at",{ascending:false}),
   db.from("school_exam_submissions").select("id,exam_id,student_name,score,correct_answers,wrong_answers,created_at").order("created_at",{ascending:false}),
   db.from("school_exams").select("id,grade,title")
  ]);
  if(gamesRes.error)throw new Error("نتایج بازی‌ها: "+gamesRes.error.message);
  if(subRes.error)throw new Error("نتایج آزمون‌ها: "+subRes.error.message);
  if(examRes.error)throw new Error("دریافت پایه آزمون‌ها: "+examRes.error.message);
  const examMap=new Map((examRes.data||[]).map(x=>[String(x.id),x]));
  const games=gamesRes.data||[];
  const exams=(subRes.data||[]).map(x=>{const e=examMap.get(String(x.exam_id));return {...x,grade:e?Number(e.grade):null,exam_title:e?.title||"آزمون حذف‌شده"}});
  let html="";
  for(let g=1;g<=6;g++){
   const gr=games.filter(x=>Number(x.grade)===g),ex=exams.filter(x=>Number(x.grade)===g);
   html+='<details class="card" style="margin:12px 0" '+(g===2?'open':'')+'><summary style="cursor:pointer;font-weight:bold;color:#214b7c;font-size:20px">📘 پایه '+names[g-1]+' <small style="font-size:14px;color:#64748b">('+ex.length+' آزمون، '+gr.length+' بازی)</small></summary><h4>📝 نتایج آزمون‌ها</h4>'+resultTable(ex,"exam")+'<h4>🎮 نتایج بازی‌ها</h4>'+resultTable(gr,"game")+'</details>';
  }
  const old=games.filter(x=>x.grade==null);
  if(old.length)html+='<details class="card" style="margin:12px 0"><summary style="cursor:pointer;font-weight:bold">📦 سوابق قدیمی بدون پایه مشخص ('+old.length+')</summary><p class="muted">این نتایج پیش از ثبت پایه ذخیره شده‌اند؛ پایه آن‌ها در پایگاه داده مشخص نیست و به‌صورت خودکار به پایه‌ای نسبت داده نشده‌اند.</p>'+resultTable(old,"game")+'</details>';
  target.innerHTML=html||"هنوز نتیجه‌ای ثبت نشده است.";
 }catch(e){console.error("Activity results load failed:",e);target.textContent="بارگذاری نتایج انجام نشد: "+(e.message||"خطای نامشخص")+" — در صورت مشاهده خطای ستون grade، ابتدا فایل SQL مربوط به دسته‌بندی نتایج را اجرا کن."}
 finally{busy=false}
};
window.updateActivityScore=async function(type,id){
 const prefix=type==="game"?"agame":"aexam",score=Number($(prefix+id)?.value);
 if(!Number.isInteger(score)||score<0||score>20){alert("نمره باید عددی بین صفر تا ۲۰ باشد.");return}
 const table=type==="game"?"geometry_results":"school_exam_submissions";
 const {error}=await db.from(table).update({score}).eq("id",id);
 if(error){alert("ویرایش نمره انجام نشد: "+error.message);return}
 await window.loadActivityResults();
};
window.deleteActivityResult=async function(type,id){
 if(!confirm("این نتیجه حذف شود؟"))return;
 const table=type==="game"?"geometry_results":"school_exam_submissions";
 const {error}=await db.from(table).delete().eq("id",id);
 if(error){alert("حذف نتیجه انجام نشد: "+error.message);return}
 await window.loadActivityResults();
};
})();