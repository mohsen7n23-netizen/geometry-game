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
function styles(){if(document.getElementById("g135-style"))return;const s=document.createElement("style");s.id="g135-style";s.textContent=".g135{direction:rtl;color:#203b61}.g135-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin:16px 0}.g135-card{display:flex;align-items:center;gap:12px;text-align:right;background:linear-gradient(140deg,#fff,#f1f7ff);color:#24466f;border:1px solid #dce8f6;border-radius:15px;padding:14px;min-height:76px;font:inherit;cursor:pointer}.g135-card .ico{font-size:28px}.g135-card small{display:block;color:#60758e;margin-top:4px}.g135-panel{border:1px solid #dce8f6;border-radius:15px;background:#fff;padding:14px;margin-top:16px}.g135-back{background:#64748b;color:#fff;border:0;border-radius:9px;padding:9px 14px;font:inherit;margin-bottom:12px}.g135-note{background:#fff8e8;border-right:4px solid #e0a52f;border-radius:8px;padding:10px;line-height:1.9}";document.head.appendChild(s)}
function scrollG135(el){if(!el)return;const y=el.getBoundingClientRect().top+window.pageYOffset-90;window.scrollTo({top:Math.max(0,y),behavior:"smooth"});}
function render(box,grade){styles();const books=data[grade];box.innerHTML='<div class="g135"><h2>📚 کتاب‌های پایه '+names[grade]+'</h2><p class="tipbox">ابتدا کتاب را انتخاب کن؛ سپس فهرست درس‌های آن نمایش داده می‌شود.</p><div class="g135-grid">'+books.map((b,i)=>'<button class="g135-card" data-book="'+i+'"><span class="ico">'+b[1]+'</span><span><b>'+esc(b[0])+'</b><small>'+fa(b.length-2)+' عنوان</small></span></button>').join("")+'</div><div class="g135-panel" id="g135-area"><p>برای دیدن فهرست درس‌ها، یکی از کتاب‌ها را انتخاب کن.</p></div></div>';
const area=box.querySelector("#g135-area");
box.querySelectorAll("[data-book]").forEach(btn=>btn.onclick=()=>{const b=books[Number(btn.dataset.book)];area.innerHTML='<button class="g135-back" id="g135-books-back">⬅ بازگشت به کتاب‌ها</button><h3>'+b[1]+' '+esc(b[0])+' پایه '+names[grade]+'</h3><div class="g135-grid">'+b.slice(2).map((l,i)=>'<button class="g135-card" data-lesson="'+i+'"><span>📄</span><span><b>'+esc(l)+'</b><small>ورود به صفحه این بخش</small></span></button>').join("")+'</div><div class="g135-note">این پایه‌ها فعلاً ساختار کتاب و فهرست شماره‌گذاری‌شده را دارند؛ محتوای درس‌ها در مرحله بعد اضافه می‌شود. عنوان‌های چاپ جدید باید با فهرست نسخه نهایی کتاب تطبیق داده شوند.</div><div id="g135-lesson"></div>';
area.querySelector("#g135-books-back").onclick=()=>{area.innerHTML='<p>برای دیدن فهرست درس‌ها، یکی از کتاب‌ها را انتخاب کن.</p>';scrollG135(box.querySelector(".g135 h2"));};
area.querySelectorAll("[data-lesson]").forEach(x=>x.onclick=()=>{const title=b[Number(x.dataset.lesson)+2];area.querySelector("#g135-lesson").innerHTML='<div class="g135-panel"><button class="g135-back" id="g135-lessons-back">⬅ بازگشت به فهرست</button><h3>'+esc(b[0])+' | '+esc(title)+'</h3><p>صفحه این درس آماده است؛ محتوای آموزشی بعداً به آن اضافه می‌شود.</p></div>';area.querySelector("#g135-lessons-back").onclick=()=>{btn.click();scrollG135(area)};scrollG135(area.querySelector("#g135-lesson"))});
scrollG135(area);
});
}
window.renderGrade135Learning=render;
})();