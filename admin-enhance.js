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
 const box=$("planAdmin");if(!box||$("planEntryTabs"))return;
 const save=$("paSave");if(!save)return;
 const manual=document.createElement("div");manual.id="planManualArea";manual.className="enhance-box";
 const fields=["paGrade","paType","paSubject","paTitle","paYear","paDate","paContent"];
 fields.forEach(id=>{const el=$(id);if(el)manual.appendChild(el.closest("label")||el)});
 const fileTools=document.createElement("div");fileTools.className="enhance-box";
 fileTools.innerHTML='<h4>📎 بارگذاری فایل در فرم ورود دستی</h4><p class="enhance-muted">ابتدا پایه، نوع طرح درس و کتاب را انتخاب کن؛ سپس فایل TXT یا JSON را انتخاب کن تا متن آن در فرم قرار بگیرد.</p><input id="planManualFile" type="file" accept=".txt,.json,text/plain,application/json"><p id="planManualFileMsg" aria-live="polite"></p>';
 manual.appendChild(fileTools);
 ["paSave","paCancel","paMsg"].forEach(id=>{const el=$(id);if(el)manual.appendChild(el)});
 const code=document.createElement("div");code.id="planCodeArea";code.className="enhance-box";code.hidden=true;
 const codeGrade=$("paGrade").cloneNode(true);codeGrade.id="planCodeGrade";
 const codeType=$("paType").cloneNode(true);codeType.id="planCodeType";
 const codeSubject=$("paSubject").cloneNode(true);codeSubject.id="planCodeSubject";
 code.innerHTML='<h4>⚡ ثبت طرح درس با کد آماده</h4><p class="enhance-muted">مشخصات طرح درس را مانند ورود دستی انتخاب کن، سپس کد آماده را وارد کن.</p><label>پایه</label>';
 code.append(codeGrade);
 code.insertAdjacentHTML("beforeend",'<label>نوع طرح درس</label>');
 code.append(codeType);
 code.insertAdjacentHTML("beforeend",'<label>کتاب / درس</label>');
 code.append(codeSubject);
 code.insertAdjacentHTML("beforeend",'<input id="planCodeTitle" placeholder="عنوان طرح درس"><input id="planCodeYear" placeholder="سال تحصیلی؛ مثال ۱۴۰۵-۱۴۰۶"><input id="planCodeDate" placeholder="تاریخ یا ماه اجرا (اختیاری)"><p class="enhance-muted">کد JSON را در کادر زیر قرار بده.</p><textarea id="planJsonCode" rows="7" dir="ltr" placeholder=\'{ "title":"عنوان", "content":"متن کامل طرح درس" }\'></textarea><button class="enhance-btn" id="loadPlanJson" type="button">بارگذاری کد در فرم</button><p id="planJsonMsg" aria-live="polite"></p>');
 const tabs=document.createElement("div");tabs.id="planEntryTabs";tabs.className="teacher-subnav";
 tabs.innerHTML='<button type="button" data-plan-tab="planManualArea">✍️ ورود دستی + فایل</button><button type="button" data-plan-tab="planCodeArea">⚡ با کد آماده</button>';
 const published=[...box.children].filter(x=>!fields.some(id=>{const el=$(id);return el&&(x===el||x.contains(el))})&&![ "H3","P"].includes(x.tagName));
 box.append(tabs,manual,code);published.forEach(x=>{if(x.parentElement===box)box.appendChild(x)});
 codeGrade.onchange=()=>{const g=Number(codeGrade.value);const source=$("paSubject");const subjectMap={1:["فارسی","نگارش","ریاضی","علوم","قرآن","هنر"],2:["فارسی","نگارش","ریاضی","علوم تجربی","قرآن","هدیه‌های آسمان","هنر","تربیت بدنی"],3:["فارسی","نگارش","ریاضی","علوم تجربی","مطالعات اجتماعی","قرآن","هدیه‌های آسمان","هنر","تربیت بدنی"],4:["فارسی","نگارش","ریاضی","علوم تجربی","مطالعات اجتماعی","قرآن","هدیه‌های آسمان","هنر","تربیت بدنی"],5:["فارسی","نگارش","ریاضی","علوم تجربی","مطالعات اجتماعی","قرآن","هدیه‌های آسمان","هنر","تربیت بدنی"],6:["فارسی","نگارش","ریاضی","علوم تجربی","مطالعات اجتماعی","قرآن","هدیه‌های آسمان","کار و فناوری","هنر","تربیت بدنی"]};codeSubject.innerHTML=(subjectMap[g]||[...source.options].map(o=>o.value)).map(v=>'<option>'+esc(v)+'</option>').join("")};
 const copyCodeMeta=()=>{ $("paGrade").value=codeGrade.value;$("paGrade").dispatchEvent(new Event("change"));$("paType").value=codeType.value;$("paSubject").value=codeSubject.value;$("paTitle").value=$("planCodeTitle").value.trim();$("paYear").value=$("planCodeYear").value.trim();$("paDate").value=$("planCodeDate").value.trim();};
 $("loadPlanJson").onclick=()=>{try{const raw=JSON.parse($("planJsonCode").value);const p=Array.isArray(raw)?raw[0]:raw;if(!p||typeof p.content!=="string"||!p.content.trim())throw Error("کد باید شامل متن content باشد.");copyCodeMeta();if(!$("paTitle").value)$("paTitle").value=p.title||"طرح درس";$("paContent").value=p.content;$("planJsonMsg").textContent="کد و مشخصات انتخاب‌شده وارد فرم شدند؛ برای انتشار، دکمه انتشار طرح درس را بزن.";$("planManualArea").hidden=false;$("planCodeArea").hidden=true;tabs.querySelector('[data-plan-tab="planManualArea"]').click();}catch(e){$("planJsonMsg").textContent="کد نامعتبر است: "+e.message}};
 $("planManualFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;const msg=$("planManualFileMsg");try{let content="",title="";if(/\.txt$/i.test(file.name)){content=await file.text();title=file.name.replace(/\.txt$/i,"")}else{let p=JSON.parse(await file.text());if(Array.isArray(p))p=p[0];content=typeof p.content==="string"?p.content:JSON.stringify(p,null,2);title=p.title||file.name.replace(/\.json$/i,"")}if(!content.trim())throw Error("فایل خالی است.");if(!$("paTitle").value.trim())$("paTitle").value=title;$("paContent").value=content;msg.textContent="فایل در فرم قرار گرفت؛ مشخصات انتخاب‌شده را بررسی و انتشار را بزن."}catch(err){msg.textContent="خطا در خواندن فایل: "+err.message}};
 tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>{manual.hidden=b.dataset.planTab!=="planManualArea";code.hidden=b.dataset.planTab!=="planCodeArea";tabs.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b))});
 tabs.querySelector('[data-plan-tab="planManualArea"]').click();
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