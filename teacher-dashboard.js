(function(){
const $=id=>document.getElementById(id);
const css=document.createElement("style");
css.textContent=`.teacher-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0}.teacher-nav button{min-height:76px;background:linear-gradient(145deg,#fff,#eaf3ff);color:#21436b;border:1px solid #d5e4f5;border-radius:15px;font-weight:bold}.teacher-nav button.active{background:linear-gradient(135deg,#17477d,#2877bd);color:#fff}.teacher-nav span{display:block;font-size:25px}.teacher-panel{background:#fff;border:1px solid #dce8f5;border-radius:16px;padding:14px;margin:12px 0}.teacher-panel[hidden]{display:none!important}.teacher-subnav{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.teacher-subnav button{background:#e8f1fc;color:#21436b;border:1px solid #cbdcf0;padding:9px 13px;border-radius:10px}.teacher-subnav button.active{background:#2877bd;color:white}@media(min-width:650px){.teacher-nav{grid-template-columns:repeat(3,minmax(0,1fr))}}`;
document.head.appendChild(css);
let built=false;
function panel(id,title){const p=document.createElement("section");p.className="teacher-panel";p.id=id;p.innerHTML="<h3>"+title+"</h3>";return p}
function setup(){
 const root=$("teacherData");if(!root||root.classList.contains("hidden")||built)return;
 const exam=$("examAdmin"),plans=$("planAdmin"),results=$("resultsTable"),manage=[...root.children].find(x=>x.matches("h3")&&x.textContent.includes("مدیریت محتوای مدرسه"));
 if(!exam||!plans||!results||!manage)return;
 built=true;
 const dashboard=document.createElement("div");dashboard.innerHTML='<h3>🗂️ میزکار آموزگار</h3><p class="muted">برای مدیریت هر بخش، دسته موردنظر را انتخاب کن.</p><div class="teacher-nav"><button data-id="td-results"><span>🏆</span>کارنامه‌ها</button><button data-id="td-exams"><span>📝</span>ساخت آزمون</button><button data-id="td-plans"><span>📚</span>طرح درس‌ها</button><button data-id="td-notices"><span>📣</span>انتشار اطلاعیه</button><button data-id="td-homework"><span>✏️</span>تکلیف روزانه</button><button data-id="td-schedule"><span>🗓️</span>برنامه کلاسی</button><button data-id="td-education"><span>🎓</span>آموزش‌ها</button></div>';
 const pResults=panel("td-results","🏆 کارنامه دانش‌آموزان"),pExams=panel("td-exams","📝 مدیریت آزمون‌ها"),pPlans=panel("td-plans","📚 مدیریت طرح درس‌ها");
 const categories={notices:panel("td-notices","📣 انتشار اطلاعیه"),homework:panel("td-homework","✏️ تکلیف روزانه"),schedule:panel("td-schedule","🗓️ برنامه کلاسی"),education:panel("td-education","🎓 انتشار آموزش‌ها")};
 const h=[...root.children].find(x=>x.matches("h3")&&x.textContent.includes("کارنامه دانش‌آموزان"));
 if(h){pResults.appendChild(h);const next=h.nextElementSibling;if(next&&next.tagName==="BUTTON")pResults.appendChild(next);pResults.appendChild(results)}
 pExams.appendChild(exam);pPlans.appendChild(plans);
 const editor=document.createElement("div");editor.id="teacherPostEditor";
 let n=manage;while(n){const next=n.nextElementSibling;if(n!==exam&&n!==plans)editor.appendChild(n);n=next}
 const type=$("postType");
 if(type){type.innerHTML='<option value="notice">اطلاعیه</option><option value="homework">تکلیف روزانه</option><option value="schedule">برنامه کلاسی</option><option value="lesson">آموزش</option>';}
 const map={notice:"notices",homework:"homework",schedule:"schedule",lesson:"education"};
 function moveEditor(){const target=categories[map[type?.value]||"education"];target.appendChild(editor);
  const date=$("postDateWrap");if(date)date.style.display=type?.value==="homework"?"block":"none";
  const hint=$("lessonEntryHint");if(hint)hint.style.display=type?.value==="lesson"?"block":"none";
  const title=$("postTitle");if(title)title.placeholder=({notice:"عنوان اطلاعیه",homework:"عنوان تکلیف",schedule:"عنوان برنامه کلاسی",lesson:"عنوان آموزش"})[type?.value]||"عنوان";
  const body=$("postContent");if(body)body.placeholder=({notice:"متن اطلاعیه را بنویس...",homework:"شرح تکلیف روزانه را بنویس...",schedule:"برنامه کلاسی را بنویس...",lesson:"متن آموزش را بنویس..."})[type?.value]||"متن";
 }
 type?.addEventListener("change",moveEditor);moveEditor();
 dashboard.append(pResults,pExams,pPlans,...Object.values(categories));
 root.insertBefore(dashboard,root.firstChild);
 const panels=[pResults,pExams,pPlans,...Object.values(categories)],buttons=[...dashboard.querySelectorAll("[data-id]")];
 function show(id){panels.forEach(p=>p.hidden=p.id!==id);buttons.forEach(b=>b.classList.toggle("active",b.dataset.id===id));if(id==="td-plans")$("paRefresh")?.click();if(id==="td-exams")$("exSave")?.closest("section")?.scrollIntoView({block:"nearest"})}
 buttons.forEach(b=>b.onclick=()=>show(b.dataset.id));show("td-results");
 const builder=$("manualExamBuilder");
 if(builder&&!$("examTabs")){
  const code=document.createElement("div"),manual=document.createElement("div");
  code.id="examCodeArea";manual.id="examManualArea";
  [...exam.children].forEach(x=>{if(x!==builder)code.appendChild(x)});
  manual.appendChild(builder);
  const tabs=document.createElement("div");tabs.id="examTabs";tabs.className="teacher-subnav";tabs.innerHTML='<button type="button" data-tab="examManualArea">✍️ ساخت دستی</button><button type="button" data-tab="examCodeArea">⚡ با کد آماده</button>';
  exam.append(tabs,manual,code);
  tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>{manual.hidden=b.dataset.tab!=="examManualArea";code.hidden=b.dataset.tab!=="examCodeArea";tabs.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b))});
  tabs.querySelector('[data-tab="examManualArea"]').click();
 }
}
const observer=new MutationObserver(()=>setup());observer.observe(document.documentElement,{childList:true,subtree:true});
setInterval(setup,800);
})();