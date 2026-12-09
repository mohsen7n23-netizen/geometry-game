(function(){
const $=id=>document.getElementById(id);
const css=document.createElement("style");
css.textContent=`.teacher-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0}.teacher-nav button{min-height:76px;background:linear-gradient(145deg,#fff,#eaf3ff);color:#21436b;border:1px solid #d5e4f5;border-radius:15px;font-weight:bold}.teacher-nav button.active{background:linear-gradient(135deg,#17477d,#2877bd);color:#fff}.teacher-nav span{display:block;font-size:25px}.teacher-panel{background:#fff;border:1px solid #dce8f5;border-radius:16px;padding:14px;margin:12px 0}.teacher-panel[hidden]{display:none!important}.teacher-subnav{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.teacher-subnav button{background:#e8f1fc;color:#21436b;border:1px solid #cbdcf0;padding:9px 13px;border-radius:10px}.teacher-subnav button.active{background:#2877bd;color:white}.post-json-box{background:#f2f8ff;border:1px solid #cbdcf0;border-radius:12px;padding:12px;margin:12px 0}.post-json-box textarea{box-sizing:border-box;width:100%;min-height:130px;padding:10px;border:1px solid #bdcde0;border-radius:9px;font:14px/1.8 monospace}.post-json-box button{background:#1769aa;color:white;border:0;border-radius:9px;padding:10px 14px;margin-top:8px}.post-manual-box{border:1px solid #dce8f5;border-radius:12px;padding:10px;margin:10px 0}.teacher-panel #publishPostBtn{display:inline-block!important;visibility:visible!important;opacity:1!important;width:100%;min-height:58px;background:linear-gradient(135deg,#1769aa,#258cbe);color:#fff;font-weight:bold;margin:12px 0}.teacher-panel #postMsg{display:block;min-height:28px}.teacher-panel #teacherPosts{margin-top:12px}@media(min-width:650px){.teacher-nav{grid-template-columns:repeat(3,minmax(0,1fr))}}`;
document.head.appendChild(css);
let built=false;
function panel(id,title){const p=document.createElement("section");p.className="teacher-panel";p.id=id;p.innerHTML="<h3>"+title+"</h3>";return p}
function setup(){
 const root=$("teacherData");if(!root||root.classList.contains("hidden")||built)return;
 const exam=$("examAdmin"),plans=$("planAdmin"),results=$("resultsTable"),manage=[...root.children].find(x=>x.matches("h3")&&x.textContent.includes("مدیریت محتوای مدرسه"));
 if(!exam||!plans||!results||!manage)return;
 built=true;
 const dashboard=document.createElement("div");
 dashboard.innerHTML='<h3>🗂️ میزکار آموزگار</h3><p class="muted">هر بخش را جداگانه انتخاب کن؛ برای آموزش، تکلیف و اطلاعیه امکان ورود دستی یا بارگذاری کد آماده وجود دارد.</p><div class="teacher-nav"><button data-id="td-results"><span>🏆</span>کارنامه‌ها</button><button data-id="td-exams"><span>📝</span>ساخت آزمون</button><button data-id="td-plans"><span>📚</span>طرح درس‌ها</button><button data-id="td-notices"><span>📣</span>انتشار اطلاعیه</button><button data-id="td-homework"><span>✏️</span>تکلیف روزانه</button><button data-id="td-schedule"><span>🗓️</span>برنامه کلاسی</button><button data-id="td-education"><span>🎓</span>آموزش‌ها</button></div>';
 const pResults=panel("td-results","🏆 کارنامه دانش‌آموزان"),pExams=panel("td-exams","📝 مدیریت آزمون‌ها"),pPlans=panel("td-plans","📚 مدیریت طرح درس‌ها");
 const categories={notices:panel("td-notices","📣 انتشار اطلاعیه"),homework:panel("td-homework","✏️ تکلیف روزانه"),schedule:panel("td-schedule","🗓️ برنامه کلاسی"),education:panel("td-education","🎓 آموزش‌ها")};
 const h=[...root.children].find(x=>x.matches("h3")&&x.textContent.includes("کارنامه دانش‌آموزان"));
 if(h){pResults.appendChild(h);const next=h.nextElementSibling;if(next&&next.tagName==="BUTTON")pResults.appendChild(next);pResults.appendChild(results)}
 pExams.appendChild(exam);pPlans.appendChild(plans);
 const editor=document.createElement("div");editor.id="teacherPostEditor";editor.className="post-manual-box";
 let n=manage;while(n){const next=n.nextElementSibling;if(n!==exam&&n!==plans)editor.appendChild(n);n=next}
 const type=$("postType");
 if(type)type.innerHTML='<option value="notice">اطلاعیه</option><option value="homework">تکلیف روزانه</option><option value="schedule">برنامه کلاسی</option><option value="lesson">آموزش</option>';
 const map={notice:"notices",homework:"homework",schedule:"schedule",lesson:"education"};
 const labels={notice:"اطلاعیه",homework:"تکلیف روزانه",schedule:"برنامه کلاسی",lesson:"آموزش"};
 function ensurePublishButton(){
  let b=$("publishPostBtn");
  if(!b){b=document.createElement("button");b.id="publishPostBtn";b.type="button";b.textContent="ارسال و انتشار";b.onclick=()=>window.publishPost?.();editor.appendChild(b)}
  b.type="button";b.textContent=window.editingPostId!==null&&window.editingPostId!==undefined?"ذخیره ویرایش":"ارسال و انتشار "+(labels[type?.value]||"محتوا");
  b.style.display="block";b.style.visibility="visible";
 }
 function loadJson(category,area){
  try{
   let data=JSON.parse(area.querySelector("textarea").value.trim());
   if(Array.isArray(data))data=data[0];
   if(!data||typeof data!=="object"||!data.title||!data.content)throw new Error("عنوان و متن در کد الزامی است.");
   const grade=$("postGrade");if(grade&&data.grade)grade.value=String(data.grade);
   if($("postType"))$("postType").value=category;
   if($("postSubject"))$("postSubject").value=data.subject||"";
   if($("postTitle"))$("postTitle").value=data.title;
   if($("postContent"))$("postContent").value=data.content;
   if($("postDate"))$("postDate").value=data.due_date||data.plan_date||data.date||"";
   if(typeof window.togglePostDate==="function")window.togglePostDate();
   const msg=area.querySelector(".json-msg");msg.textContent="✅ کد بارگذاری شد. پایه و فرم تکمیل شدند؛ برای انتشار، دکمه آبی «ارسال و انتشار» را بزن.";
   editor.querySelector("#postMsg")?.replaceChildren(document.createTextNode("کد آماده در فرم قرار گرفت؛ برای انتشار دکمه ارسال را بزن."));
   ensurePublishButton();
   editor.scrollIntoView({behavior:"smooth",block:"nearest"});
  }catch(e){area.querySelector(".json-msg").textContent="کد نامعتبر است: "+e.message}
 }
 function makeJsonArea(category){
  const box=document.createElement("div");box.className="post-json-box";box.hidden=true;
  box.innerHTML='<h4>⚡ انتشار '+labels[category]+' با کد آماده</h4><p>کد JSON را اینجا قرار بده و «بارگذاری کد» را بزن. پس از تکمیل فرم، دکمه ارسال را بزن تا منتشر شود.</p><textarea dir="ltr" spellcheck="false" placeholder=\'{ "grade": 2, "title": "عنوان", "subject": "موضوع", "content": "متن کامل", "due_date": "2026-12-10" }\'></textarea><button type="button">بارگذاری کد در فرم</button><p class="json-msg" aria-live="polite"></p>';
  box.querySelector("button").onclick=()=>loadJson(category,box);return box;
 }
 function showCategory(category,mode="manual"){
  const target=categories[category];if(!target)return;
  Object.values(categories).forEach(p=>p.hidden=p!==target);
  const manual=target.querySelector(".post-manual-box"),json=target.querySelector(".post-json-box"),file=target.querySelector(".post-file-box");
  if(manual)manual.hidden=mode!=="manual";if(json)json.hidden=mode!=="code";if(file)file.hidden=mode!=="file";
  target.querySelectorAll("[data-mode]").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));
  if(type&&type.value!==category){type.value=category;type.dispatchEvent(new Event("change",{bubbles:true}))}
  target.appendChild(editor);ensurePublishButton();
  const date=$("postDateWrap");if(date)date.style.display=category==="homework"?"block":"none";
  const hint=$("lessonEntryHint");if(hint)hint.style.display=category==="lesson"?"block":"none";
  if($("postDate"))$("postDate").required=category==="homework";
  if($("postTitle"))$("postTitle").placeholder="عنوان "+labels[category];
  if($("postContent"))$("postContent").placeholder="متن "+labels[category]+" را بنویس...";
  if($("postSubject"))$("postSubject").placeholder=category==="lesson"?"نام کتاب / درس":"موضوع (اختیاری)";
  dashboard.querySelectorAll(".teacher-nav button").forEach(b=>b.classList.toggle("active",b.dataset.id==="td-"+category));
  const panels=[pResults,pExams,pPlans,...Object.values(categories)];panels.forEach(p=>p.hidden=p!==target);
 }
 Object.entries(categories).forEach(([category,target])=>{
  const tabs=document.createElement("div");tabs.className="teacher-subnav";
  tabs.innerHTML='<button type="button" data-mode="manual">✍️ ورود دستی</button><button type="button" data-mode="code">⚡ با کد آماده</button><button type="button" data-mode="file">📎 بارگذاری فایل</button>';
  const json=makeJsonArea(category),file=document.createElement("div");file.className="post-file-box post-json-box";file.hidden=true;
  file.innerHTML='<h4>📎 بارگذاری فایل '+labels[category]+'</h4><p>فایل JSON یا TXT مربوط به همین بخش را انتخاب کن.</p><input type="file" accept=".json,.txt,application/json,text/plain"><p class="file-msg" aria-live="polite"></p>';
  file.querySelector("input").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const raw=await f.text();let p;if(f.name.toLowerCase().endsWith(".txt"))p={title:f.name.replace(/\\.txt$/i,""),content:raw};else{p=JSON.parse(raw);if(Array.isArray(p))p=p[0]}if(!p||!p.title||!p.content)throw Error("فایل باید عنوان و متن داشته باشد.");if($("postGrade")&&p.grade)$("postGrade").value=String(p.grade);if(type)$("postType").value=category;if($("postSubject"))$("postSubject").value=p.subject||"";$("postTitle").value=p.title;$("postContent").value=p.content;if($("postDate"))$("postDate").value=p.due_date||p.plan_date||p.date||"";if(typeof window.togglePostDate==="function")window.togglePostDate();file.querySelector(".file-msg").textContent="فایل بارگذاری شد؛ فرم را بررسی و ارسال کن.";ensurePublishButton()}catch(err){file.querySelector(".file-msg").textContent="خطا: "+err.message}};
  target.append(tabs,json,file);
  tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>showCategory(category,b.dataset.mode));
 });
 const panels=[pResults,pExams,pPlans,...Object.values(categories)];
 dashboard.append(pResults,pExams,pPlans,...Object.values(categories));root.insertBefore(dashboard,root.firstChild);
 const buttons=[...dashboard.querySelectorAll(".teacher-nav [data-id]")];
 function show(id){
  const target=panels.find(p=>p.id===id);panels.forEach(p=>p.hidden=p!==target);
  buttons.forEach(b=>b.classList.toggle("active",b.dataset.id===id));
  if(id==="td-plans")$("paRefresh")?.click();
  if(id==="td-exams")$("exSave")?.closest("section")?.scrollIntoView({block:"nearest"});
  const category=id==="td-notices"?"notice":id==="td-homework"?"homework":id==="td-schedule"?"schedule":id==="td-education"?"lesson":null;
  if(category)showCategory(category,"manual");
 }
 buttons.forEach(b=>b.onclick=()=>show(b.dataset.id));
 show("td-results");
 const builder=$("manualExamBuilder");
 if(builder&&!$("examTabs")){
  const code=document.createElement("div"),manual=document.createElement("div"),file=document.createElement("div");code.id="examCodeArea";manual.id="examManualArea";file.id="examFileArea";
  [...exam.children].forEach(x=>{if(x!==builder)code.appendChild(x)});manual.appendChild(builder);
  file.innerHTML='<h4>📎 بارگذاری فایل آزمون</h4><p>فایل JSON یا TXT آزمون را انتخاب کن؛ محتوای آن در کادر کد قرار می‌گیرد.</p><input type="file" accept=".json,.txt,application/json,text/plain"><p class="file-msg" aria-live="polite"></p>';
  file.querySelector("input").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{$("exCode").value=await f.text();$("exMsg").textContent="فایل بارگذاری شد؛ عنوان و تاریخ را بررسی و انتشار آزمون را بزن."}catch(err){file.querySelector(".file-msg").textContent="خواندن فایل ناموفق بود."}};
  const tabs=document.createElement("div");tabs.id="examTabs";tabs.className="teacher-subnav";tabs.innerHTML='<button type="button" data-tab="examManualArea">✍️ ورود دستی</button><button type="button" data-tab="examCodeArea">⚡ با کد آماده</button><button type="button" data-tab="examFileArea">📎 بارگذاری فایل</button>';
  exam.append(tabs,manual,code,file);
  tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>{manual.hidden=b.dataset.tab!=="examManualArea";code.hidden=b.dataset.tab!=="examCodeArea";file.hidden=b.dataset.tab!=="examFileArea";tabs.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b))});
  tabs.querySelector('[data-tab="examManualArea"]').click();
 }
}
const observer=new MutationObserver(()=>setup());observer.observe(document.documentElement,{childList:true,subtree:true});
setInterval(setup,800);
})();