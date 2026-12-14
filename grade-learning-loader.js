(function(){"use strict";
const files={1:"grade1-learning.js?v=1",2:"grade2-learning.js?v=191",3:"grade3-learning.js?v=1",4:"grade4-learning.js?v=1",5:"grade5-learning.js?v=1",6:"grade6-learning.js?v=3"};
const pending={};
window.loadGradeLearning=function(grade){
 const file=files[Number(grade)];if(!file)return Promise.reject(new Error("ماژول این پایه تعریف نشده است."));
 const renderer="renderGrade"+Number(grade)+"Learning";
 if(typeof window[renderer]==="function")return Promise.resolve(window[renderer]);
 if(pending[grade])return pending[grade];
 pending[grade]=new Promise((resolve,reject)=>{const script=document.createElement("script");script.src=file;script.async=true;
 script.onload=()=>typeof window[renderer]==="function"?resolve(window[renderer]):reject(new Error("تابع نمایش آموزش پایه بارگذاری نشد."));
 script.onerror=()=>{delete pending[grade];reject(new Error("بارگذاری فایل آموزش پایه با خطا روبه‌رو شد."));};document.head.appendChild(script);});
 return pending[grade];
};let gamesPending=null;
window.loadGrade2Games=function(){
 if(typeof window.renderGrade2Games==="function")return Promise.resolve(window.renderGrade2Games);
 if(gamesPending)return gamesPending;
 gamesPending=new Promise((resolve,reject)=>{
  const script=document.createElement("script");script.src="grade2-games.js?v=17";script.async=true;
  script.onload=()=>typeof window.renderGrade2Games==="function"?resolve(window.renderGrade2Games):reject(new Error("تابع بازی‌های پایه دوم بارگذاری نشد."));
  script.onerror=()=>{gamesPending=null;reject(new Error("بارگذاری فایل بازی‌ها ناموفق بود."));};
  document.head.appendChild(script);
 });
 return gamesPending;
};
})();