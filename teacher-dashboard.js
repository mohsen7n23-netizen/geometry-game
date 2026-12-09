(function(){
const $=id=>document.getElementById(id);
const style=document.createElement("style");
style.textContent=`
.teacher-dashboard{margin:18px 0}
.teacher-dashboard h3{color:#214b7c}
.teacher-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0}
.teacher-nav button{min-height:76px;background:linear-gradient(145deg,#fff,#eaf3ff);color:#21436b;border:1px solid #d5e4f5;border-radius:15px;box-shadow:0 4px 12px #244a7710;font-weight:bold}
.teacher-nav button.active{background:linear-gradient(135deg,#17477d,#2877bd);color:white}
.teacher-nav span{display:block;font-size:25px;margin-bottom:3px}
.teacher-panel{background:#fff;border:1px solid #dce8f5;border-radius:16px;padding:14px;margin:12px 0}
.teacher-panel[hidden]{display:none!important}
.teacher-panel>h3{margin-top:4px}
.teacher-subnav{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0}
.teacher-subnav button{background:#e8f1fc;color:#21436b;border:1px solid #cbdcf0;padding:9px 12px;border-radius:10px}
.teacher-subnav button.active{background:#2877bd;color:white}
@media(min-width:650px){.teacher-nav{grid-template-columns:repeat(3,minmax(0,1fr))}}
`;
document.head.appendChild(style);
let built=false;
function makePanel(id,title,icon){const p=document.createElement("section");p.className="teacher-panel";p.id=id;p.innerHTML="<h3>"+icon+" "+title+"</h3>";return p}
function setup(){
 const root=$("teacherData");if(!root||root.classList.contains("hidden")||built)return;
 const exam=$("examAdmin"),plans=$("planAdmin"),results=$("resultsTable");
 if(!exam||!plans||!results)return;
 built=true;
 const nav=document.createElement("div");nav.className="teacher-dashboard";
 nav.innerHTML='<h3>🗂️ میزکار آموزگار</h3><p class="muted">برای مدیریت هر بخش، یکی از دسته‌های زیر را انتخاب کن.</p><div class="teacher-nav"><button data-panel="td-results"><span>🏆</span>کارنامه‌ها</button><button data-panel="td-exams"><span>📝</span>ساخت آزمون</button><button data-panel="td-plans"><span>📚</span>طرح درس‌ها</button><button data-panel="td-notices"><span>📣</span>انتشار اطلاعیه</button><button data-panel="td-homework"><span>✏️</span>تکلیف روزانه</button><button data-panel="td-schedule"><span>🗓️</span>برنامه کلاسی</button><button data-panel="td-education"><span>🎓</span>آموزش‌ها</button></div>';
 const resultPanel=makePanel("td-results","کارنامه دانش‌آموزان","🏆");
 const examPanel=makePanel("td-exams","مدیریت آزمون‌ها","📝");
 const planPanel=makePanel("td-plans","مدیریت طرح درس‌ها","📚");
 const contentPanels={notices:makePanel("td-notices","انتشار اطلاعیه","📣"),homework:makePanel("td-homework","ثبت تکلیف روزانه","✏️"),schedule:makePanel("td-schedule","برنامه کلاسی","🗓️"),education:makePanel("td-education","انتشار آموزش‌ها","🎓")};
 const h=[...root.children].find(x=>x.matches("h3")&&x.textContent.includes("کارنامه دانش‌آموزان"));
 if(h){resultPanel.appendChild(h);const refresh=h.nextElementSibling;if(refresh&&refresh.tagName==="BUTTON")resultPanel.appendChild(refresh);resultPanel.appendChild(results)}
 examPanel.appendChild(exam);planPanel.appendChild(plans);
 const manage=[...root.children].find(x=>x.matches("h3")&&x.textContent.includes("مدیریت محتوای مدرسه"));
 if(manage){
  const nodes=[];let n=manage;while(n){const next=n.nextElementSibling;nodes.push(n);n=next}
  const targetFor=type=>type==="notice"?"notices":type==="homework"?"homework":type==="schedule"?"schedule":"education";
  nodes.forEach(node=>{if(node.id==="examAdmin"||node.id==="planAdmin")return;const type=node.id==="postType"?"":null;
   const sel=node.id==="postType"?node:null;
   if(sel){for(const p of Object.values(contentPanels))p.appendChild(node);return}
   // Content form controls are placed in their corresponding category panel.
   if(node.id==="postGrade"||node.id==="postDateWrap"||node.id==="lessonEntryHint"||node.id==="postSubject"||node.id==="postTitle"||node.id==="postContent"||node.id==="publishPostBtn"||node.id==="cancelEditBtn"||node.id==="postMsg"||node.id==="teacherPosts"||node.textContent.includes("محتوای منتشرشده")||node.textContent.includes("برای هر پایه")){
    Object.values(contentPanels).forEach(p=>p.appendChild(node.cloneNode(false)));
    // Preserve original nodes in education by default; moved below when type changes.
    contentPanels.education.appendChild(node);
   }else if(node.tagName==="HR"){contentPanels.education.appendChild(node)}
  });
  const selector=$("postType");
  if(selector){
   selector.innerHTML='<option value="notice">اطلاعیه</option><option value="homework">تکلیف روزانه</option><option value="schedule">برنامه کلاسی</option><option value="lesson">آموزش</option>';
   function sync(){const key=targetFor(selector.value);const active=contentPanels[key];const fieldIds=["postGrade","postDateWrap","lessonEntryHint","postSubject","postTitle","postContent","publishPostBtn","cancelEditBtn","postMsg","teacherPosts"];
    // Keep one shared editor visible in the selected category; panel navigation controls visibility.
    fieldIds.forEach(id=>{const el=$(id);if(el)active.appendChild(el)});
    const labels={notice:"عنوان اطلاعیه",homework:"عنوان تکلیف",schedule:"عنوان برنامه کلاسی",lesson:"عنوان آموزش"};
    if($("postTitle"))$("postTitle").placeholder=labels[selector.value];
    if($("postContent"))$("postContent").placeholder=selector.value==="notice"?"متن اطلاعیه را بنویس...":selector.value==="homework"?"شرح تکلیف روزانه را بنویس...":selector.value==="schedule"?"برنامه کلاسی را بنویس...":"متن آموزش را بنویس...";
    const date=$("postDateWrap");if(date)date.style.display=selector.value==="homework"?"block":"none";
    const hint=$("lessonEntryHint");if(hint)hint.style.display=selector.value==="lesson"?"block":"none";
   }
   selector.addEventListener("change",sync);sync();
  }
 }
 nav.append(resultPanel,examPanel,planPanel,...Object.values(contentPanels));
 root.insertBefore(nav,root.firstChild);
 const panels=[resultPanel,examPanel,planPanel,...Object.values(contentPanels)];
 const buttons=[...nav.querySelectorAll("[data-panel]")];
 function show(id){panels.forEach(p=>p.hidden=p.id!==id);buttons.forEach(b=>b.classList.toggle("active",b.dataset.panel===id));if(id==="td-exams"&&window.loadAdminExamList)window.loadAdminExamList();if(id==="td-plans"&&$("paRefresh"))$("paRefresh").click()}
 buttons.forEach(b=>b.addEventListener("click",()=>show(b.dataset.panel)));
 show("td-results");
 // Add explicit sub-tabs separating manual question entry and JSON/code publishing.
 const builder=$("manualExamBuilder");
 if(builder){
  const original=[...exam.children].filter(x=>x!==builder);
  const manual=document.createElement("div"),code=document.createElement("div");
  manual.id="examManualTab";code.id="examCodeTab";
  const manualTitle=document.createElement("h4");manualTitle.textContent="✍️ ساخت دستی آزمون";manual.append(manualTitle,builder);
  const codeTitle=document.createElement("h4");codeTitle.textContent="⚡ انتشار آزمون با کد آماده";
  original.forEach(x=>{if(x.id!=="exList"&&x.id!=="exReports")code.appendChild(x)});
  const reports=$("exList"),reports2=$("exReports");if(reports)code.appendChild(reports);if(reports2)code.appendChild(reports2);
  const tabs=document.createElement("div");tabs.className="teacher-subnav";tabs.innerHTML='<button type="button" data-ex-tab="examManualTab">ساخت دستی</button><button type="button" data-ex-tab="examCodeTab">با کد آماده</button>';
  exam.append(tabs,manual,code);
  tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>{manual.hidden=b.dataset.exTab!=="examManualTab";code.hidden=b.dataset.exTab!=="examCodeTab";tabs.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b))});
  tabs.querySelector('[data-ex-tab="examManualTab"]').click();
 }
}
const observer=new MutationObserver(()=>{if(!built){setup();}});
observer.observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("click",e=>{if(e.target.closest('button[onclick*="teacherLogin"]'))setTimeout(setup,700)});
setInterval(setup,900);
})();