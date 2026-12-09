(function(){
const $=id=>document.getElementById(id);
const subjects={
  2:["فارسی","نگارش","ریاضی","علوم تجربی","قرآن","هدیه‌های آسمان","هنر","تربیت بدنی"],
  6:["فارسی","نگارش","ریاضی","علوم تجربی","مطالعات اجتماعی","قرآن","هدیه‌های آسمان","کار و فناوری","هنر","تربیت بدنی"]
};
const types=[["daily","📘","طرح درس روزانه"],["monthly","🗓️","طرح درس ماهانه"],["yearly","🏫","طرح درس سالانه"]];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function setup(){
 const grid=document.querySelector("#portalMenu .portalGrid");
 if(grid&&!$("plansMenu")){
  const b=document.createElement("button");b.id="plansMenu";
  b.innerHTML='<span class="menu-icon">🧑‍🏫</span>طرح درس‌ها';
  b.onclick=()=>openSection("plans");
  const games=grid.querySelector('button[onclick*="games"]');
  if(games)grid.insertBefore(b,games);else grid.appendChild(b);
 }
}
function showTypes(box){
 const g=Number(typeof selectedGrade!==\"undefined\"?selectedGrade:2);
 box.innerHTML='<div class="pl-head"><div class="pl-icon">📚</div><h2>طرح درس‌ها | پایه '+(g===6?"ششم":"دوم")+'</h2><p>نوع طرح درس را انتخاب کن.</p></div><div class="pl-grid">'+types.map(([id,icon,title])=>'<button class="pl-card" onclick="choosePlanType(\''+id+'\')"><span>'+icon+'</span><strong>'+title+'</strong><small>انتخاب و مشاهده عنوان درس‌ها</small></button>').join("")+'</div>';
}
window.choosePlanType=function(type){
 const box=$("portalContent"),g=Number(typeof selectedGrade!==\"undefined\"?selectedGrade:2),found=types.find(x=>x[0]===type);
 if(!found)return;
 box.innerHTML='<button class="backBtn" onclick="openSection(\'plans\')">↩ بازگشت</button><h2>'+found[1]+' '+found[2]+' | پایه '+(g===6?"ششم":"دوم")+'</h2><p class="pl-note">ابتدا عنوان درس را انتخاب کن.</p><div class="pl-subjects">'+subjects[g].map((s,i)=>'<button class="pl-subject" onclick="showPlanOutline(\''+type+'\',\''+esc(s)+'\')"><span>📖</span>'+s+'<small>مشاهده چارچوب طرح درس</small></button>').join("")+'</div>';
};
window.showPlanOutline=function(type,subject){
 const box=$("portalContent"),g=Number(typeof selectedGrade!==\"undefined\"?selectedGrade:2),t=types.find(x=>x[0]===type);
 const fields=type==="daily"?["موضوع و عنوان درس","اهداف رفتاری","وسایل و رسانه‌های آموزشی","ایجاد انگیزه و ارزشیابی آغازین","ارائه و مراحل تدریس","فعالیت‌های یادگیری دانش‌آموزان","جمع‌بندی و ارزشیابی پایانی","تکلیف و فعالیت تکمیلی"]:type==="monthly"?["اهداف آموزشی ماه","فهرست درس‌ها و صفحات","تقویم و زمان‌بندی هفتگی","روش‌ها و فعالیت‌های آموزشی","ابزار و منابع","ارزشیابی مستمر","جبران و پشتیبانی یادگیری"]:["اهداف کلی سالانه","بودجه‌بندی ماهانه و فصل‌ها","محتوا و سرفصل‌های اصلی","روش‌ها و راهبردهای تدریس","منابع و امکانات آموزشی","شیوه‌های ارزشیابی","برنامه جبرانی و غنی‌سازی"];
 box.innerHTML='<button class="backBtn" onclick="choosePlanType(\''+type+'\')">↩ بازگشت به عنوان درس‌ها</button><article class="pl-sheet"><div class="pl-head"><div class="pl-icon">'+t[1]+'</div><h2>'+t[2]+'</h2><p>پایه '+(g===6?"ششم":"دوم")+' | درس: '+esc(subject)+'</p></div><div class="pl-meta"><label>نام آموزگار<input id="plTeacher" placeholder="نام آموزگار"></label><label>سال تحصیلی<input id="plYear" placeholder="مثلاً ۱۴۰۵-۱۴۰۶"></label><label>تاریخ / بازه زمانی<input id="plDate" placeholder="تاریخ یا ماه موردنظر"></label></div>'+fields.map((f,i)=>'<label class="pl-field"><strong>'+ (i+1)+'. '+f+'</strong><textarea placeholder="'+f+' را بنویس..."></textarea></label>').join("")+'<button class="pl-print" onclick="window.print()">🖨️ چاپ / ذخیره PDF</button></article>';
};
const original=window.openSection;
if(original)window.openSection=function(which){if(which==="plans"){const box=$("portalContent");box.classList.remove("hidden");showTypes(box)}else original(which)};
const style=document.createElement("style");style.textContent=`.pl-head{text-align:center;color:#214b7c}.pl-icon{font-size:42px}.pl-grid,.pl-subjects{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px;margin:18px 0}.pl-card,.pl-subject{background:linear-gradient(145deg,#fff,#eef6ff);color:#23436b;border:1px solid #d5e5f7;border-radius:17px;min-height:112px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;box-shadow:0 5px 15px #244a7710}.pl-card span{font-size:30px}.pl-card small,.pl-subject small{font-size:12px;color:#64748b}.pl-subject{min-height:82px;font-weight:bold}.pl-subject span{font-size:23px}.pl-note{text-align:center;color:#64748b}.pl-sheet{background:#fff;border:1px solid #d8e5f2;border-radius:18px;padding:16px;margin-top:12px}.pl-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.pl-meta label,.pl-field{display:block;color:#284a70;margin:12px 0}.pl-meta input,.pl-field textarea{width:100%;box-sizing:border-box;padding:11px;border:1px solid #cbd8e8;border-radius:9px;font:inherit}.pl-field textarea{min-height:78px;margin-top:7px}.pl-print{display:block;margin:20px auto;background:#147b73}@media print{body *{visibility:hidden!important}.pl-sheet,.pl-sheet *{visibility:visible!important}.pl-sheet{position:absolute;inset:0;border:0;width:auto}.pl-print,.backBtn{display:none!important}}`;
document.head.appendChild(style);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup);else setup();
})();