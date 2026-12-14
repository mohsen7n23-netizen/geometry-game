(function(){
"use strict";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fa=n=>String(n).replace(/[0-9]/g,d=>"۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
const seq=(p,n)=>{const a=[];for(let i=1;i<=n;i++)a.push(p+" "+fa(i));return a};
const names={1:"اول",3:"سوم",4:"چهارم",5:"پنجم"};
const standard=["فارسی","نگارش فارسی","ریاضی","علوم تجربی","آموزش قرآن","هدیه‌های آسمان","مطالعات اجتماعی"];
const icons=["📖","✍️","➗","🔬","📿","🌱","🌍"];
const data={};
[3,4,5].forEach(g=>{data[g]=standard.map((n,i)=>[n,icons[i],...(i===2?seq("فصل",8):i===3?seq("درس",14):seq("درس",17))])});
data[1]=[
["فارسی می‌خوانم","📖",...seq("درس",17)],
["فارسی می‌نویسم","✍️",...seq("نگاره",8),...seq("نشانه",10)],
["نگارش فارسی","📝",...seq("درس",16)],
["ریاضی دوست‌داشتنی","➗",...seq("فصل",8)],
["ریاضی","🔢",...seq("فصل",8)],
["علوم تجربی","🔬",...seq("درس",14)],
["آموزش قرآن","📿",...seq("درس",12)],
["جهان پیرامون","🌍",...seq("بخش",8)],
["هنر و خلاقیت","🎨",...seq("فعالیت",8)],
["حرکت و بازی","⚽",...seq("فعالیت",8)]
];
function styles(){if(document.getElementById("g135-style"))return;const s=document.createElement("style");s.id="g135-style";s.textContent=".g135{direction:rtl;color:#203b61}.g135-head{display:flex;align-items:center;gap:12px;padding:18px;border-radius:20px;background:linear-gradient(120deg,#173b70,#2877b8 65%,#20a99c);color:#fff;box-shadow:0 10px 24px #204d7b25}.g135-head .cap{font-size:34px}.g135-head h2{margin:0}.g135-sub{margin:10px 2px 16px;color:#64758c;font-size:15px}.g135-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));gap:13px;margin:16px 0}.g135-card{display:flex;align-items:center;gap:12px;text-align:right;background:linear-gradient(145deg,#fff,#f0f6ff);color:#24466f;border:1px solid #dce8f6;border-radius:17px;padding:14px;min-height:84px;font:inherit;cursor:pointer;box-shadow:0 5px 15px #244a7710;transition:transform .18s,box-shadow .18s,border-color .18s}.g135-card:hover{transform:translateY(-3px);border-color:#a9c5e8;box-shadow:0 10px 22px #244a7718}.g135-card .ico{width:48px;height:48px;flex:0 0 48px;display:grid;place-items:center;border-radius:15px;background:linear-gradient(135deg,#dcecff,#e4f7f3);font-size:27px}.g135-card small{display:block;color:#718198;margin-top:4px;font-size:13px}.g135-panel{border:1px solid #dce8f6;border-radius:18px;background:#fff;padding:16px;margin-top:18px;box-shadow:0 8px 22px #244a770c;scroll-margin-top:100px}.g135-back{background:linear-gradient(120deg,#64748b,#475569);color:#fff;border:0;border-radius:11px;padding:10px 15px;font:inherit;margin:0 0 14px;min-height:44px}.g135-note{background:#f1f8ff;border-right:4px solid #3b82c4;border-radius:10px;padding:10px 13px;line-height:1.9;color:#52677f}@media(max-width:520px){.g135-grid{grid-template-columns:1fr;gap:10px}.g135-card{min-height:74px}.g135-panel{padding:12px}}";document.head.appendChild(s)}
function scrollG135(el){if(!el)return;requestAnimationFrame(()=>{const y=el.getBoundingClientRect().top+window.pageYOffset-88;window.scrollTo({top:Math.max(0,y),behavior:"smooth"})})}
function render(box,grade){
 styles();
 const books=data[grade];
 if(!books){box.innerHTML="<p>فهرست این پایه در دسترس نیست.</p>";return}
 box.innerHTML='<div class="g135"><div class="g135-head"><span class="cap">📚</span><div><h2>کتاب‌های پایه '+names[grade]+'</h2><div>مسیر یادگیری و آموزش کتاب‌ها</div></div></div><p class="g135-sub">برای مشاهده فهرست، روی کارت کتاب موردنظر بزنید.</p><div class="g135-grid" data-g135-books>'+books.map((b,i)=>'<button type="button" class="g135-card" data-g135-book="'+i+'"><span class="ico">'+b[1]+'</span><span><b>'+esc(b[0])+'</b><small>'+fa(b.length-2)+' عنوان در فهرست</small></span></button>').join("")+'</div><div class="g135-panel" data-g135-area><p>هنوز کتابی انتخاب نشده است.</p></div></div>';
 const root=box.querySelector(".g135");
 root.addEventListener("click",event=>{
  const bookButton=event.target.closest("[data-g135-book]");
  const lessonButton=event.target.closest("[data-g135-lesson]");
  const backBooks=event.target.closest("[data-g135-back-books]");
  const backLessons=event.target.closest("[data-g135-back-lessons]");
  const area=root.querySelector("[data-g135-area]");
  if(bookButton){
   const b=books[Number(bookButton.dataset.g135Book)];
   if(!b)return;
   area.innerHTML='<button type="button" class="g135-back" data-g135-back-books>⬅ بازگشت به کتاب‌ها</button><h3>'+b[1]+' '+esc(b[0])+' پایه '+names[grade]+'</h3><div class="g135-grid">'+b.slice(2).map((l,i)=>'<button type="button" class="g135-card" data-g135-lesson="'+i+'"><span class="ico">📄</span><span><b>'+esc(l)+'</b><small>مشاهده صفحه درس</small></span></button>').join("")+'</div><div class="g135-note">ساختار این بخش آماده است؛ محتوای آموزشی درس‌ها در مرحله بعد افزوده می‌شود.</div><div data-g135-lesson-page></div>';
   scrollG135(area);return;
  }
  if(backBooks){area.innerHTML="<p>برای مشاهده فهرست، یک کتاب را انتخاب کنید.</p>";scrollG135(root.querySelector("[data-g135-books]"));return}
  if(lessonButton){
   
   const title=books.find(b=>area.querySelector("h3")?.textContent?.includes(b[0]));
   const lesson=title?.[Number(lessonButton.dataset.g135Lesson)+2]||"درس";
   const page=area.querySelector("[data-g135-lesson-page]");
   page.innerHTML='<div class="g135-panel"><button type="button" class="g135-back" data-g135-back-lessons>⬅ بازگشت به فهرست درس‌ها</button><h3>'+esc(title?.[0]||"کتاب")+' | '+esc(lesson)+'</h3><p>صفحه این درس آماده است؛ محتوای آموزشی آن در مرحله بعد اضافه می‌شود.</p></div>';
   scrollG135(page);return;
  }
  if(backLessons){const b=books.find(x=>area.querySelector("h3")?.textContent?.includes(x[0]));if(b){const idx=books.indexOf(b);root.querySelector('[data-g135-book="'+idx+'"]')?.click()}scrollG135(area);return}
 });
}
window.renderGrade135Learning=render;
})();