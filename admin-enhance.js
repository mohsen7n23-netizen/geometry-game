(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function addStyle(){const s=document.createElement("style");s.textContent=`
.enhance-box{background:#f7fbff;border:1px solid #cfe0f4;border-radius:14px;padding:14px;margin:14px 0}
.enhance-box textarea,.enhance-box input,.enhance-box select{box-sizing:border-box;width:100%;padding:10px;margin:6px 0;border:1px solid #cbd8e8;border-radius:9px;font:inherit}
.enhance-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.enhance-btn{background:#1769aa;color:#fff;border:0;border-radius:9px;padding:11px 15px;font:inherit;margin:5px}
.enhance-muted{font-size:13px;color:#52657b;line-height:1.8}
@media print{body{background:#fff!important}body *{visibility:hidden!important}.pl-sheet,.pl-sheet *{visibility:visible!important}.pl-sheet{position:absolute!important;inset:0!important;width:auto!important;box-shadow:none!important;background:#fff!important;padding:12mm!important}.pl-print-head{display:block!important}.pl-sheet .pl-content{font-size:14pt!important}.pl-sheet .pl-head{border-bottom:3px double #23436b;padding-bottom:12px;margin-bottom:18px}}
.pl-print-head{display:none}
`;document.head.appendChild(s)}
function setupPlans(){
 const box=$("planAdmin");if(!box||$("planJsonCode"))return;
 const grade=$("paGrade"),type=$("paType"),subject=$("paSubject"),title=$("paTitle"),year=$("paYear"),date=$("paDate"),content=$("paContent"),save=$("paSave");
 if(!grade||!type||!subject||!title||!content||!save)return;
 const style=document.createElement("style");style.textContent=".plan-import-area{background:#f5f9ff;border:1px solid #cbdcf0;border-radius:12px;padding:12px;margin:12px 0}.plan-import-area textarea,.plan-import-area input{box-sizing:border-box;width:100%;padding:10px;margin:7px 0;border:1px solid #cbd8e8;border-radius:9px;font:inherit}.plan-import-area button{background:#1769aa;color:#fff;border:0;border-radius:9px;padding:10px 14px;margin:5px}";document.head.appendChild(style);
 const code=document.createElement("section");code.className="plan-import-area";code.innerHTML='<h4>⚡ کد آماده (پس از انتخاب مشخصات بالا)</h4><p class="enhance-muted">ابتدا پایه، نوع طرح درس، کتاب و عنوان را در فرم بالا مشخص کن؛ سپس کد را وارد کن.</p><textarea id="planJsonCode" rows="7" dir="ltr" placeholder=\'{ "content": "متن کامل طرح درس" }\'></textarea><button type="button" id="loadPlanJson">بارگذاری کد در متن طرح درس</button><p id="planJsonMsg" aria-live="polite"></p>';
 const file=document.createElement("section");file.className="plan-import-area";file.innerHTML='<h4>📎 بارگذاری فایل</h4><p class="enhance-muted">مشخصات بالا را تکمیل کن؛ سپس فایل TXT یا JSON را انتخاب کن. متن فایل در کادر متن طرح درس قرار می‌گیرد.</p><input id="planEntryFile" type="file" accept=".txt,.json,text/plain,application/json"><button type="button" id="loadPlanFile">بارگذاری فایل در متن طرح درس</button><p id="planFileMsg" aria-live="polite"></p>';
 const heading=[...box.children].find(x=>x.tagName==="H3"||x.tagName==="P");
 if(heading&&heading.parentElement===box){let anchor=heading;while(anchor.nextElementSibling&&anchor.nextElementSibling!==grade)anchor=anchor.nextElementSibling;}
 const fields=[grade,type,subject,title,year,date,content].filter(Boolean);
 const saveHolder=save.parentElement;
 const list=[...box.children].find(x=>x.id==="paList");
 fields.forEach(el=>{const holder=el.closest("label")||el; if(holder.parentElement!==box)box.insertBefore(holder,saveHolder||list||null)});
 const codeLabel=document.createElement("div");codeLabel.className="plan-import-area";codeLabel.innerHTML="<h4>✍️ ورود دستی</h4><p class='enhance-muted'>متن طرح درس را مستقیم در کادر بالا بنویس؛ یا از کد آماده و فایل در بخش‌های پایین استفاده کن.</p>";
 if(content.parentElement===box)box.insertBefore(codeLabel,content);
 box.insertBefore(code,saveHolder||list||null);box.insertBefore(file,saveHolder||list||null);
 $("loadPlanJson").onclick=()=>{try{const raw=$("planJsonCode").value.trim();let p=JSON.parse(raw);if(Array.isArray(p))p=p[0];if(!p||typeof p.content!=="string"||!p.content.trim())throw Error("کد باید شامل متن content باشد.");if(!grade.value||!type.value||!subject.value||!title.value.trim())throw Error("ابتدا پایه، نوع طرح درس، کتاب و عنوان را در فرم بالا کامل کن.");content.value=p.content;$("planJsonMsg").textContent="کد در متن طرح درس قرار گرفت؛ مشخصات بالا را بررسی و انتشار را بزن."}catch(e){$("planJsonMsg").textContent="خطا: "+e.message}};
 $("loadPlanFile").onclick=async()=>{try{if(!grade.value||!type.value||!subject.value||!title.value.trim())throw Error("ابتدا پایه، نوع طرح درس، کتاب و عنوان را در فرم بالا کامل کن.");const f=$("planEntryFile").files[0];if(!f)throw Error("ابتدا فایل را انتخاب کن.");let textValue;if(/\.txt$/i.test(f.name))textValue=await f.text();else{let p=JSON.parse(await f.text());if(Array.isArray(p))p=p[0];if(!p||typeof p.content!=="string")throw Error("فایل JSON باید دارای content باشد.");textValue=p.content}if(!textValue.trim())throw Error("فایل خالی است.");content.value=textValue;$("planFileMsg").textContent="فایل در متن طرح درس قرار گرفت؛ مشخصات را بررسی و انتشار را بزن."}catch(e){$("planFileMsg").textContent="خطا: "+e.message}};
}


let draft=[];
function setupExams(){
 const box=$("examAdmin");if(!box||$("manualExamBuilder"))return;
 const wrap=document.createElement("div");wrap.id="manualExamBuilder";wrap.className="enhance-box";wrap.innerHTML='<h4>✍️ ساخت آزمون به‌صورت دستی</h4><p class="enhance-muted">متن سؤال و گزینه‌ها را وارد کن. گزینه‌ها را هرکدام در یک خط بنویس و پاسخ درست را انتخاب کن.</p><input id="mqText" placeholder="متن سؤال"><textarea id="mqOptions" rows="4" placeholder="گزینه اول&#10;گزینه دوم&#10;گزینه سوم&#10;گزینه چهارم"></textarea><div class="enhance-row"><select id="mqAnswer"><option value="0">پاسخ درست: گزینه اول</option><option value="1">پاسخ درست: گزینه دوم</option><option value="2">پاسخ درست: گزینه سوم</option><option value="3">پاسخ درست: گزینه چهارم</option><option value="4">پاسخ درست: گزینه پنجم</option><option value="5">پاسخ درست: گزینه ششم</option></select><button class="enhance-btn" id="mqAdd">افزودن سؤال به آزمون</button></div><div id="mqList"></div><button class="enhance-btn" id="mqPublish">انتشار آزمون دستی</button><hr><h4>⚡ انتشار با کد آماده</h4><p class="enhance-muted">اگر کد آزمون را از ChatGPT گرفتی، آن را در کادر کد آزمون بالا وارد کن و دکمه «انتشار آزمون» اصلی را بزن.</p>';
 box.insertBefore(wrap,box.firstChild.nextSibling);
 $("mqAdd").onclick=()=>{const q=$("mqText").value.trim(),opts=$("mqOptions").value.split(/\n/).map(x=>x.trim()).filter(Boolean),a=Number($("mqAnswer").value);if(!q||opts.length<2||opts.length>6||a>=opts.length){alert("سؤال، حداقل دو گزینه و پاسخ درست معتبر وارد کن.");return}draft.push({question:q,options:opts,answer:a});$("mqText").value="";$("mqOptions").value="";drawDraft()};
 $("mqPublish").onclick=()=>{if(!draft.length){alert("ابتدا حداقل یک سؤال اضافه کن.");return}const json={version:1,questions:draft};$("exCode").value=JSON.stringify(json,null,2);$("exSave").click()};
 function drawDraft(){$("mqList").innerHTML='<p><b>سؤال‌های آماده: '+draft.length+'</b></p>'+draft.map((q,i)=>'<div class="excard"><b>'+(i+1)+'. '+esc(q.question)+'</b><p>'+q.options.map((o,j)=>(j+1)+') '+esc(o)+(j===q.answer?' ✓':'')).join('<br>')+'</p><button class="enhance-btn" data-remove="'+i+'">حذف سؤال</button></div>').join("");$("mqList").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{draft.splice(Number(b.dataset.remove),1);drawDraft()})}
}
function addPrintHeader(){
 const original=window.readSchoolPlan;if(typeof original!=="function"||original._letterhead)return;
 const wrapped=async function(id){await original(id);setTimeout(()=>{const sheet=document.querySelector(".pl-sheet");if(!sheet)return;let head=sheet.querySelector(".pl-print-head");if(!head){head=document.createElement("div");head.className="pl-print-head";head.innerHTML='<div style="text-align:center;border-bottom:3px double #23436b;padding:4px 0 12px;margin-bottom:16px"><div style="font-size:22px;font-weight:bold">مدرسه انقلاب پیری دن</div><div style="font-size:14px">سامانه هوشمند آموزشی | کلاس دوم و ششم آرامش</div><div style="font-size:12px;margin-top:5px">طرح درس آموزشی</div></div>';sheet.insertBefore(head,sheet.firstChild)}if(!sheet.querySelector(".pl-print-btn")){const b=document.createElement("button");b.className="pl-print-btn enhance-btn";b.textContent="📄 دریافت / چاپ PDF با سربرگ مدرسه";b.onclick=()=>window.print();sheet.insertBefore(b,head.nextSibling)}} ,100)};
 wrapped._letterhead=true;window.readSchoolPlan=wrapped;
}
function init(){addStyle();setupPlans();setupExams();addPrintHeader();setTimeout(initLater,500)}
function initLater(){setupPlans();setupExams();addPrintHeader()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();