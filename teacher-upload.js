(function(){
"use strict";
const $=id=>document.getElementById(id);
function button(label){const b=document.createElement("button");b.type="button";b.textContent=label;b.style.cssText="background:#0f766e;color:white;border:0;border-radius:10px;padding:12px 16px;margin:8px 4px;min-height:48px;";return b}
function uploadButton(parent,label,accept,handler,key){
 if(!parent||parent.querySelector('[data-upload-key="'+key+'"]'))return;
 const wrap=document.createElement("div");wrap.dataset.uploadKey=key;wrap.style.cssText="border:1px dashed #80a6c9;border-radius:12px;padding:12px;margin:12px 0;background:#f4faff";
 const b=button(label),input=document.createElement("input"),msg=document.createElement("p");
 input.type="file";input.accept=accept;input.hidden=true;msg.setAttribute("aria-live","polite");b.onclick=()=>input.click();
 input.onchange=async()=>{const f=input.files&&input.files[0];if(!f)return;try{const text=await f.text();await handler(text,f);msg.textContent="✅ فایل خوانده شد. فرم را بررسی کن و دکمه انتشار را بزن."}catch(e){msg.textContent="❌ فایل معتبر نیست: "+(e.message||"خطا")}};
 wrap.append(b,input,msg);parent.appendChild(wrap);
}
function parse(text){const x=JSON.parse(text);return Array.isArray(x)?x[0]:x}
function init(){
 const plan=$("planAdmin");
 if(plan&&$("planJsonCode"))uploadButton($("planJsonTools")||$("planJsonCode").parentElement,"📎 بارگذاری فایل طرح درس",".json,.txt,application/json,text/plain",async t=>{$("planJsonCode").value=t;$("loadPlanJson")?.click()},"plan-file");
 const exam=$("examAdmin");
 if(exam&&$("exCode"))uploadButton($("exCode").parentElement,"📎 بارگذاری فایل آزمون",".json,.txt,application/json,text/plain",async t=>{$("exCode").value=t;$("exMsg").textContent="فایل بارگذاری شد؛ عنوان و تاریخ را کامل کن و انتشار آزمون را بزن."},"exam-file");
 const editor=$("teacherPostEditor");
 if(editor&&$("postContent"))uploadButton(editor,"📎 بارگذاری فایل آموزش / تکلیف / اطلاعیه / برنامه",".json,.txt,application/json,text/plain",async t=>{
  const p=parse(t);
  if(!p||typeof p!=="object"||!p.title||!p.content)throw Error("ساختار فایل باید title و content داشته باشد.");
  if($("postGrade")&&p.grade)$("postGrade").value=String(p.grade);
  if($("postType")&&p.post_type)$("postType").value=p.post_type;
  if($("postSubject"))$("postSubject").value=p.subject||"";
  $("postTitle").value=p.title;$("postContent").value=p.content;
  if($("postDate"))$("postDate").value=p.due_date||p.plan_date||p.date||"";
  if(typeof window.togglePostDate==="function")window.togglePostDate();
  $("postMsg").textContent="فایل بارگذاری شد؛ اطلاعات را بررسی و ارسال کن.";
 },"post-file");
}
const mo=new MutationObserver(init);mo.observe(document.documentElement,{childList:true,subtree:true});if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();