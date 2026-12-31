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
 dashboard.innerHTML='<h3>🗂️ میزکار مدیر</h3><p class="muted">هر بخش را جداگانه انتخاب کن؛ برای آموزش، تکلیف و اطلاعیه امکان ورود دستی یا بارگذاری کد آماده وجود دارد.</p><div class="teacher-nav"><button data-id="td-results"><span>🏆</span>نتایج</button><button data-id="td-exams"><span>📝</span>ساخت آزمون</button><button data-id="td-plans"><span>📚</span>طرح درس‌ها</button><button data-id="td-notices"><span>📣</span>انتشار اطلاعیه</button><button data-id="td-homework"><span>✏️</span>تکلیف روزانه</button><button data-id="td-schedule"><span>🗓️</span>برنامه کلاسی</button><button data-id="td-education"><span>🎓</span>آموزش‌ها</button><button data-id="td-handouts"><span>📄</span>مدیریت جزوات PDF</button><button data-id="td-parent-messages"><span>💬</span>پیام‌های والدین</button><button data-id="td-roster" type="button" onclick="openTeacherRoster()"><span>👩‍🎓</span>فهرست دانش‌آموزان</button></div>';
 const pResults=panel("td-results","🏆 نتایج دانش‌آموزان"),pExams=panel("td-exams","📝 مدیریت آزمون‌ها"),pPlans=panel("td-plans","📚 مدیریت طرح درس‌ها");
 const categories={notices:panel("td-notices","📣 انتشار اطلاعیه"),homework:panel("td-homework","✏️ تکلیف روزانه"),schedule:panel("td-schedule","🗓️ برنامه کلاسی"),education:panel("td-education","🎓 آموزش‌ها"),handout:panel("td-handouts","📄 بارگذاری و مدیریت جزوات PDF")};
 const pParentMessages=panel("td-parent-messages","💬 پیام‌های والدین");
 const parentMessagesSection=[...root.querySelectorAll("section")].find(x=>x.querySelector("#parentMessagesList"));
 if(parentMessagesSection)pParentMessages.appendChild(parentMessagesSection);
 const h=[...root.children].find(x=>x.matches("h3")&&x.textContent.includes("کارنامه دانش‌آموزان"));
 if(h){const examBox=document.createElement("div");examBox.id="examResultsBox";examBox.innerHTML='<h4>📝 نتایج آزمون‌ها</h4><div id="onlineExamReports">برای دریافت کارنامه‌های آزمون آنلاین، بخش را باز کن.</div>';pResults.appendChild(examBox);const next=h.nextElementSibling;examBox.appendChild(h);if(next&&next.tagName==="BUTTON")examBox.appendChild(next);examBox.appendChild(results);const gameBox=document.createElement("div");gameBox.id="gameResultsBox";gameBox.hidden=true;gameBox.innerHTML='<h4>🎮 نتایج بازی‌ها</h4><div id="gradeGameResultsTable">برای دریافت نتایج بازی‌ها، پنل را تازه‌سازی کنید.</div>';pResults.appendChild(gameBox);const sub=document.createElement("div");sub.className="teacher-subnav";sub.innerHTML='<button type="button" class="active" data-report="exam">📝 نتایج آزمون‌ها</button><button type="button" data-report="game">🎮 نتایج بازی‌ها</button>';pResults.insertBefore(sub,examBox);sub.querySelectorAll("button").forEach(b=>b.onclick=()=>{const isGame=b.dataset.report==="game";examBox.hidden=isGame;gameBox.hidden=!isGame;sub.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));if(isGame)window.loadGradeGameResults?.();else window.loadOnlineExamReports?.()})}
 pExams.appendChild(exam);
 // Keep all lesson-plan controls inside their dashboard tab.
 // Previously only #planAdmin moved here; its password gate stayed outside,
 // leaving the tab apparently empty and making the button seem unresponsive.
 const planGate=$("teacherPlanGate"),planPublisher=$("planJsonPublisher"),planPassword=$("planPasswordManager");
 if(planGate)pPlans.appendChild(planGate);
 pPlans.appendChild(plans);
 if(planPublisher)pPlans.appendChild(planPublisher);
 if(planPassword)pPlans.appendChild(planPassword);
 const editor=document.createElement("div");editor.id="teacherPostEditor";editor.className="post-manual-box";
 let n=manage;while(n){const next=n.nextElementSibling;if(n!==exam&&n!==plans)editor.appendChild(n);n=next}
 const type=$("postType");
 if(type)type.innerHTML='<option value="notice">اطلاعیه</option><option value="homework">تکلیف روزانه</option><option value="schedule">برنامه کلاسی</option><option value="lesson">آموزش</option><option value="handout">جزوات PDF</option>';
 const map={notice:"notices",homework:"homework",schedule:"schedule",lesson:"education",handout:"handouts"};
 const labels={notice:"اطلاعیه",homework:"تکلیف روزانه",schedule:"برنامه کلاسی",lesson:"آموزش",handout:"جزوه PDF"};
 function ensurePublishButton(){
  let b=$("publishPostBtn");
  if(!b){b=document.createElement("button");b.id="publishPostBtn";b.type="button";b.textContent="ارسال و انتشار";b.onclick=()=>window.publishPost?.();editor.appendChild(b)}
  b.type="button";b.textContent=window.editingPostId!==null&&window.editingPostId!==undefined?"ذخیره ویرایش":"ارسال و انتشار "+(labels[type?.value]||"محتوا");
  b.style.display="block";b.style.visibility="visible";
 }
 function loadJson(category,area){
  try{
   if(!$("postGrade")?.value||!$("postTitle")?.value.trim())throw new Error("ابتدا پایه و عنوان را در فرم بالای همین صفحه انتخاب کن.");
   let data=JSON.parse(area.querySelector("textarea").value.trim());if(Array.isArray(data))data=data[0];
   if(!data||typeof data.content!=="string"||!data.content.trim())throw new Error("کد باید شامل متن content باشد.");
   if(type)type.value=category;$("postContent").value=data.content;
   area.querySelector(".json-msg").textContent="متن کد در فرم قرار گرفت؛ مشخصات را بررسی و دکمه انتشار را بزن.";
   ensurePublishButton();$("postContent").scrollIntoView({behavior:"smooth",block:"center"});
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
  if(type&&type.value!==category){type.value=category;type.dispatchEvent(new Event("change",{bubbles:true}))}
  target.insertBefore(editor,target.querySelector(".teacher-subnav")||target.firstChild);ensurePublishButton();
  const date=$("postDateWrap");if(date){date.style.display=(category==="homework"||category==="notice")?"block":"none";date.firstChild.textContent=category==="notice"?"📅 تاریخ انتشار اطلاعیه: ":"📅 تاریخ انجام تکلیف: ";}
  const hint=$("lessonEntryHint");if(hint)hint.style.display=category==="lesson"?"block":"none";
  const pdfHint=$("postPdfHint");if(pdfHint)pdfHint.style.display=category==="handout"?"block":"none";
  const audioHint=$("postAudioHint");if(audioHint)audioHint.style.display=category==="lesson"?"block":"none";
  const body=$("postContent"),questions=$("postQuestions");if(body)body.style.display=category==="handout"?"none":"block";if(questions)questions.style.display=category==="handout"?"none":"block";
  if($("postDate"))$("postDate").required=category==="homework"||category==="notice";
  if($("postTitle"))$("postTitle").placeholder="عنوان "+labels[category];
  if($("postContent"))$("postContent").placeholder="متن "+labels[category]+" را بنویس...";
  if($("postSubject"))$("postSubject").placeholder=category==="lesson"?"نام کتاب / درس":"موضوع (اختیاری)";
  target.querySelectorAll("[data-mode]").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));
  const json=target.querySelector(".post-json-box:not(.post-file-box)"),file=target.querySelector(".post-file-box");
  if(json)json.hidden=category==="handouts";if(file)file.hidden=category==="handouts"?mode!=="file":false;
  const list=target.querySelector(".handout-admin-list");if(list)list.hidden=mode!=="list";
  dashboard.querySelectorAll(".teacher-nav button").forEach(b=>b.classList.toggle("active",b.dataset.id==="td-"+category));
  const panels=[pResults,pExams,pPlans,...Object.values(categories),pParentMessages];panels.forEach(p=>p.hidden=p!==target);
  const focus=mode==="code"?json:mode==="file"?file:mode==="list"?$("teacherPosts"):editor;focus?.scrollIntoView({behavior:"smooth",block:"nearest"});
 }

 Object.entries(categories).forEach(([category,target])=>{
  const tabs=document.createElement("div");tabs.className="teacher-subnav";
  tabs.innerHTML=category==="handouts"?'<button type="button" data-mode="file">📎 بارگذاری PDF</button><button type="button" data-mode="list">📚 فهرست جزوات</button>':'<button type="button" data-mode="manual">✍️ ورود دستی</button><button type="button" data-mode="code">⚡ با کد آماده</button><button type="button" data-mode="file">📎 بارگذاری فایل</button>';
  const json=makeJsonArea(category),file=document.createElement("div");file.className="post-file-box post-json-box";file.hidden=true;
  file.innerHTML='<h4>📎 بارگذاری فایل '+labels[category]+'</h4><p>فایل JSON یا TXT مربوط به همین بخش را انتخاب کن.</p><input type="file" accept=".json,.txt,application/json,text/plain"><p class="file-msg" aria-live="polite"></p>';
  file.querySelector("input").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(!$("postGrade")?.value||!$("postTitle")?.value.trim())throw Error("ابتدا پایه و عنوان را در فرم بالای همین صفحه انتخاب کن.");let content;if(f.name.toLowerCase().endsWith(".txt"))content=await f.text();else{let p=JSON.parse(await f.text());if(Array.isArray(p))p=p[0];if(!p||typeof p.content!=="string")throw Error("فایل JSON باید دارای content باشد.");content=p.content}if(!content.trim())throw Error("فایل خالی است.");if(type)type.value=category;$("postContent").value=content;file.querySelector(".file-msg").textContent="فایل در متن فرم قرار گرفت؛ مشخصات را بررسی و دکمه انتشار را بزن.";ensurePublishButton()}catch(err){file.querySelector(".file-msg").textContent="خطا: "+err.message}};
  if(category==="handouts"){
   json.hidden=true;file.innerHTML='<h4>📄 بارگذاری جزوه برای پایه انتخاب‌شده</h4><p>عنوان جزوه و نام کتاب را در فرم وارد کن، سپس فایل PDF را انتخاب و دکمه انتشار را بزن. محدودیت حجمی اختصاصی در سایت اعمال نمی‌شود.</p>';
   const pdfHint=$("postPdfHint");if(pdfHint)file.appendChild(pdfHint);
   const list=document.createElement("div");list.className="handout-admin-list";list.innerHTML='<p>برای دیدن، ویرایش یا حذف جزوه‌های منتشرشده، از «فهرست جزوات» استفاده کن.</p>';
   target.append(tabs,json,file,list);
   tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>{if(b.dataset.mode==="list"){const filter=$("managePostType");if(filter){filter.value="handout";window.renderTeacherPosts?.()}showCategory(category,"list");}else showCategory(category,"file");});
  }else{target.append(tabs,json,file);tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>showCategory(category,b.dataset.mode));}
 });
 const panels=[pResults,pExams,pPlans,...Object.values(categories),pParentMessages];
 dashboard.append(pResults,pExams,pPlans,categories.notices,categories.schedule,categories.education,categories.homework,categories.handout,pParentMessages);root.insertBefore(dashboard,root.firstChild);
 const buttons=[...dashboard.querySelectorAll(".teacher-nav [data-id]")];
 function show(id){
  const target=panels.find(p=>p.id===id);panels.forEach(p=>p.hidden=p!==target);
  buttons.forEach(b=>b.classList.toggle("active",b.dataset.id===id));
  if(id==="td-plans")$("paRefresh")?.click();
  const category=id==="td-notices"?"notice":id==="td-schedule"?"schedule":id==="td-education"?"lesson":id==="td-homework"?"homework":id==="td-handouts"?"handout":null;
  if(category)showCategory(category,"manual");
  // انتقال خودکار به ابتدای زیر‌بخش انتخاب‌شده
  requestAnimationFrame(()=>target?.scrollIntoView({behavior:"smooth",block:"start"}));
 }
 buttons.forEach(b=>b.onclick=()=>{if(b.dataset.id==="td-roster"){window.openTeacherRoster?.();return}show(b.dataset.id)});
 show("td-results");window.loadOnlineExamReports?.();
 const builder=$("manualExamBuilder");
 if(builder&&!exam.dataset.examLayoutReady){
  exam.dataset.examLayoutReady="1";
  const meta=document.createElement("section");meta.className="post-manual-box exam-meta";meta.innerHTML="<h4>۱) مشخصات آزمون</h4>";
  const manual=document.createElement("section");manual.id="examManualArea";manual.className="post-manual-box";
  const code=document.createElement("section");code.id="examCodeArea";code.className="post-json-box";
  const file=document.createElement("section");file.id="examFileArea";file.className="post-json-box";
  const tabs=document.createElement("div");tabs.id="examTabs";tabs.className="teacher-subnav";
  tabs.innerHTML='<button type="button" data-tab="examManualArea">✍️ ساخت دستی</button><button type="button" data-tab="examCodeArea">⚡ کد آماده</button><button type="button" data-tab="examFileArea">📎 بارگذاری فایل</button>';
  const title=$("exTitle"),grade=$("exGrade"),date=$("exDate"),passwordToggle=$("exPasswordToggle"),passwordPanel=$("exPasswordPanel"),raw=$("exCode"),save=$("exSave"),cancel=$("exCancel"),msg=$("exMsg"),list=$("exList"),reports=$("exReports");
  const wrapField=(label,el)=>{const w=document.createElement("label");w.style.display="block";w.style.margin="10px 0";const t=document.createElement("span");t.textContent=label;t.style.display="block";t.style.fontWeight="bold";w.append(t,el);return w};
  meta.append(wrapField("پایه تحصیلی",grade),wrapField("عنوان آزمون",title));if(passwordToggle){passwordToggle.type="button";passwordToggle.style.cssText+=";display:block!important;visibility:visible!important;opacity:1!important;width:100%;min-height:48px;margin:12px 0;background:#6d28d9!important;color:#fff!important;font-weight:bold";meta.appendChild(passwordToggle)}if(passwordPanel){passwordPanel.style.display="none";passwordPanel.style.visibility="visible";passwordPanel.style.opacity="1";passwordPanel.style.width="100%";meta.appendChild(passwordPanel)}const examDateField=wrapField("تاریخ آزمون (تقویم شمسی)",date);if(date?.dataset.jalaliReady){const jalaliVisible=date.nextElementSibling,jalaliPopup=jalaliVisible?.nextElementSibling;if(jalaliVisible&&!jalaliVisible.classList.contains("jalali-pop"))examDateField.appendChild(jalaliVisible);if(jalaliPopup?.classList.contains("jalali-pop"))examDateField.appendChild(jalaliPopup);}meta.appendChild(examDateField);meta.append(wrapField("ساعت شروع آزمون",$("exTime")),wrapField("مدت آزمون",$("exDuration")),wrapField("وضعیت آزمون",$("exActive")));
  manual.appendChild(builder);
  code.innerHTML='<h4>۲) ساخت آزمون با کد آماده</h4><p>کد JSON آزمون را در کادر زیر قرار بده؛ کد باید شامل آرایه questions و پاسخ درست هر سؤال باشد.</p>';
  if(raw){raw.style.width="100%";raw.style.boxSizing="border-box";code.appendChild(raw)}
  file.innerHTML='<h4>۳) بارگذاری فایل آزمون</h4><p>فایل JSON آزمون را انتخاب کن؛ پس از بارگذاری، کد در بخش «کد آماده» قرار می‌گیرد.</p><input type="file" accept=".json,application/json"><p class="file-msg" aria-live="polite"></p>';
  file.querySelector("input").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(!grade.value||!title.value.trim()||!date.value)throw Error("ابتدا پایه، عنوان و تاریخ آزمون را مشخص کن.");const parsed=JSON.parse(await f.text());if(!Array.isArray(parsed.questions)||!parsed.questions.length)throw Error("فایل باید شامل آرایه questions باشد.");raw.value=JSON.stringify(parsed,null,2);file.querySelector(".file-msg").textContent="فایل آماده شد؛ برای انتشار، دکمه انتشار آزمون را بزن."}catch(err){file.querySelector(".file-msg").textContent="خطا: "+err.message}};
  const actions=document.createElement("div");actions.className="post-manual-box";
  if(save){save.type="button";save.textContent="🚀 انتشار آزمون";actions.appendChild(save)}
  if(cancel)actions.appendChild(cancel);
  if(msg){msg.setAttribute("aria-live","polite");actions.appendChild(msg)}
  if(list)actions.appendChild(list);if(reports)actions.appendChild(reports);
  const heading=exam.querySelector("h3"),intro=heading?.nextElementSibling;
  exam.replaceChildren();if(heading)exam.appendChild(heading);if(intro&&intro.tagName==="P")exam.appendChild(intro);
  exam.append(meta,tabs,manual,code,file,actions);
  const activate=id=>{[manual,code,file].forEach(x=>x.hidden=x.id!==id);tabs.querySelectorAll("button").forEach(b=>b.classList.toggle("active",b.dataset.tab===id))};
  tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>activate(b.dataset.tab));
  activate("examManualArea");
 }
}
window.setupTeacherDashboard=setup;
const observer=new MutationObserver(()=>setup());observer.observe(document.documentElement,{childList:true,subtree:true});
setInterval(setup,800);
})();