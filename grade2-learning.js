/* آموزش‌های موضوعی پایه دوم؛ هر درس در سه بخش آموزش، تمرین و نمونه‌سؤال */
(function(){
"use strict";
const math=[
["عددها تا ۱۰۰۰","عددهای سه‌رقمی از صدگان، دهگان و یکان ساخته می‌شوند. برای خواندن عدد، ابتدا صدگان، سپس دهگان و بعد یکان را می‌خوانیم.","عدد ۳۴۲ یعنی ۳ صدتایی، ۴ ده‌تایی و ۲ یکی.","عدد ۵۲۶ چند صدتایی دارد؟",["۵","۲","۶"],0],
["جمع و تفریق","برای جمع و تفریق می‌توانیم از جدول ارزش مکانی کمک بگیریم. ابتدا یکان‌ها، سپس دهگان‌ها و صدگان‌ها را حساب می‌کنیم.","۲۳۴ + ۱۲۵ را با جدا کردن صدگان، دهگان و یکان حل کن.","حاصل ۳۲۰ + ۴۰ چیست؟",["۳۶۰","۳۴۰","۳۲۰"],0],
["جمع با انتقال","اگر جمع یکان‌ها یا دهگان‌ها به ۱۰ یا بیشتر برسد، یک دسته به مرتبه‌ی بالاتر می‌بریم.","۴۸ + ۲۷ را با دسته‌بندی یکان‌ها حل کن.","در ۲۸ + ۱۵، حاصل چند است؟",["۳۳","۴۳","۴۵"],1],
["تفریق با تبدیل","گاهی برای کم کردن، یک ده‌تایی را به ۱۰ یکی یا یک صدتایی را به ۱۰ ده‌تایی تبدیل می‌کنیم.","۵۲ - ۲۸ را با شکل یا چوب‌خط نشان بده.","حاصل ۶۰ - ۲۵ چیست؟",["۳۵","۴۵","۲۵"],0],
["الگوها","در الگوها یک قانون تکرار یا تغییر وجود دارد. قانون را پیدا کن و ادامه بده.","۲، ۴، ۶، ... سه عدد بعدی را بنویس.","عدد بعد از ۱۵، ۲۰، ۲۵ کدام است؟",["۲۸","۳۰","۳۵"],1],
["اندازه‌گیری","برای اندازه‌گیری طول از سانتی‌متر و متر، برای جرم از گرم و کیلوگرم و برای گنجایش از لیتر استفاده می‌کنیم.","طول یک مداد و یک کتاب را با خط‌کش اندازه بگیر.","برای اندازه‌گیری طول کلاس کدام مناسب‌تر است؟",["متر","لیتر","کیلوگرم"],0],
["شکل‌های هندسی","مثلث سه ضلع، مربع چهار ضلع مساوی، مستطیل چهار ضلع و دایره خط خمیده‌ی بسته دارد.","در خانه سه وسیله‌ی شبیه مستطیل پیدا کن.","کدام شکل سه ضلع دارد؟",["مربع","مثلث","دایره"],1],
["تقارن","اگر شکلی را از خط تقارن تا کنیم، دو بخش آن روی هم قرار می‌گیرند.","یک قلب یا پروانه بکش و خط تقارنش را نشان بده.","خط تقارن چه می‌کند؟",["شکل را به دو بخش هم‌شکل تقسیم می‌کند","شکل را رنگ می‌کند","شکل را بزرگ می‌کند"],0],
["زمان","ساعت برای اندازه‌گیری زمان است. یک ساعت ۶۰ دقیقه و نیم ساعت ۳۰ دقیقه است.","زمان شروع و پایان یک فعالیت را یادداشت کن.","نیم ساعت چند دقیقه است؟",["۲۰","۳۰","۶۰"],1],
["داده و نمودار","با جدول و نمودار تصویری می‌توانیم اطلاعات را مرتب کنیم و آن‌ها را با هم مقایسه کنیم.","میوه‌ی مورد علاقه‌ی خانواده را بپرس و نتیجه را در جدول بنویس.","نمودار برای چه کاری به ما کمک می‌کند؟",["مرتب کردن و مقایسه‌ی اطلاعات","اندازه‌گیری دما","نوشتن داستان"],0]
];
const science=[
["زندگی ما و گردش زمین","زمین به دور خودش می‌چرخد. روشنایی و تاریکی شبانه‌روز به این چرخش مربوط است.","یک تصویر از آسمان روز و شب بکش و تفاوتشان را بنویس.","شب و روز به کدام حرکت زمین مربوط است؟",["چرخش زمین به دور خودش","بارش باران","وزش باد"],0],
["هوای سالم","هوای پاک برای نفس کشیدن و سلامت جانداران ضروری است. دود و آلودگی هوا را ناسالم می‌کند.","دو راه برای پاکیزه نگه داشتن هوا نام ببر.","کدام کار به پاکیزگی هوا کمک می‌کند؟",["سوزاندن زباله","کاشت درخت","زیاد کردن دود"],1],
["زندگی گیاهان","گیاه برای رشد به آب، نور، هوا و خاک مناسب نیاز دارد. ریشه آب را جذب می‌کند و برگ‌ها در رشد گیاه نقش دارند.","یک دانه را در شرایط مناسب بکار و تغییراتش را نقاشی کن.","کدام بخش گیاه معمولاً آب را جذب می‌کند؟",["ریشه","گلبرگ","میوه"],0],
["جانوران","جانوران در محل‌های گوناگون زندگی می‌کنند و برای زنده ماندن به آب، غذا و هوای مناسب نیاز دارند.","سه جانور را نام ببر و محل زندگی آن‌ها را بگو.","ماهی بیشتر در کجا زندگی می‌کند؟",["آب","بیابان خشک","روی درخت"],0],
["بدن سالم","خواب کافی، غذای متنوع، فعالیت بدنی مناسب و پاکیزگی به سلامت بدن کمک می‌کنند.","یک برنامه‌ی ساده برای خواب و بهداشت روزانه بنویس.","کدام کار به سلامت کمک می‌کند؟",["شستن دست‌ها","نخوردن آب","بی‌خوابی"],0],
["آب و زندگی","آب برای انسان، گیاهان و جانوران ضروری است. باید در مصرف آب صرفه‌جویی کنیم و آن را آلوده نکنیم.","سه راه صرفه‌جویی در آب را بنویس.","کدام رفتار درست است؟",["باز گذاشتن شیر آب","بستن شیر هنگام مسواک","ریختن زباله در آب"],1],
["مواد اطراف ما","مواد ویژگی‌های گوناگونی دارند؛ بعضی سخت، بعضی نرم، بعضی شفاف و بعضی کدر هستند.","سه وسیله را از نظر جنس و سختی مقایسه کن.","شیشه‌ی تمیز معمولاً چه ویژگی‌ای دارد؟",["شفاف است","خوراکی است","پارچه‌ای است"],0],
["نور و صدا","برای دیدن به نور و برای شنیدن به صدا نیاز داریم. صدا از لرزش به وجود می‌آید.","چند منبع نور و چند منبع صدا در اطراف خود پیدا کن.","برای شنیدن از کدام اندام استفاده می‌کنیم؟",["گوش","چشم","پوست"],0],
["زمین و محیط زندگی","خاک، آب، هوا و جانداران در محیط زندگی با هم ارتباط دارند. مراقبت از طبیعت وظیفه‌ی همه‌ی ماست.","یک کار کوچک برای تمیز نگه داشتن محیط مدرسه پیشنهاد بده.","کدام رفتار از طبیعت مراقبت می‌کند؟",["رها کردن زباله","آسیب زدن به گیاه","جمع‌آوری زباله"],2],
["نیرو و حرکت","هل دادن و کشیدن می‌تواند حرکت یا شکل بعضی چیزها را تغییر دهد.","با یک توپ، هل دادن و کشیدن را به شکل بی‌خطر مشاهده و توصیف کن.","هل دادن توپ چه اثری دارد؟",["می‌تواند آن را به حرکت درآورد","آن را به آب تبدیل می‌کند","نور تولید می‌کند"],0]
];
const quran=[
["حمد","سپاسگزاری از خداوند و درخواست راهنمایی برای انتخاب راه درست."],
["ناس","برای آرامش و دوری از وسوسه‌های بد، از خداوند یاری می‌خواهیم."],
["فلق","از خداوند می‌خواهیم ما را از بدی‌ها و آسیب‌ها حفظ کند."],
["توحید (اخلاص)","خداوند یگانه است و هیچ‌کس مانند او نیست."],
["نصر","پیروزی و یاری از سوی خداست و انسان باید سپاسگزار باشد."],
["کوثر","خداوند نعمت‌های فراوان به پیامبر عطا کرده است؛ سپاسگزاری و عبادت اهمیت دارد."],
["عصر","زمان ارزشمند است؛ ایمان، کار نیک، سفارش به حق و شکیبایی اهمیت دارند."],
["فیل","خداوند از خانه‌ی خود در برابر سپاه فیل محافظت کرد."],
["ماعون","نماز و عبادت باید با مهربانی، توجه به نیازمندان و کار نیک همراه باشد."],
["کافرون","در باور و پرستش، هرکس راه خود را دارد؛ باید بر باور درست خود پایدار بود."],
["شرح (انشراح)","خداوند پس از سختی، آسانی قرار می‌دهد و به انسان امید می‌بخشد."],
["تین","خداوند انسان را با ارزش آفریده و کار نیک اهمیت دارد."],
["قدر","شب قدر شب ارزشمند نزول قرآن و سرشار از برکت و رحمت است."]
];
const messages=[
["سپاسگزاری","برای نعمت‌هایی که خداوند به ما داده است، شکرگزار باشیم و از آن‌ها درست استفاده کنیم."],
["مهربانی","با خانواده، دوستان و همه‌ی مردم با مهربانی و احترام رفتار کنیم."],
["کمک به نیازمندان","اگر کسی به کمک ما نیاز داشت، تا جایی که می‌توانیم یاری‌اش کنیم."],
["راست‌گویی","همیشه راست بگوییم و از دروغ دوری کنیم."],
["نماز و یاد خدا","خداوند را یاد کنیم و نماز را با توجه و علاقه بخوانیم."],
["پاکیزگی","بدن، لباس، خانه، مدرسه و محیط زندگی را پاکیزه نگه داریم."],
["احترام به پدر و مادر","با پدر و مادر مهربان باشیم و به سخنان درست آن‌ها توجه کنیم."],
["دوستی و همکاری","با دوستان همکاری کنیم و از آزار و تمسخر دیگران دوری کنیم."],
["صبر و شکیبایی","هنگام دشواری آرامش خود را حفظ کنیم و با تلاش ادامه دهیم."],
["امانت‌داری","از وسایلی که به ما سپرده می‌شود مراقبت کنیم و آن‌ها را سالم برگردانیم."],
["انفاق و بخشش","از داشته‌های خود به اندازه‌ی توان به دیگران ببخشیم."],
["دانایی و یادگیری","برای آموختن تلاش کنیم و از پرسیدن سؤال نترسیم."],
["پرهیز از اسراف","آب، غذا، برق و دیگر نعمت‌ها را بیهوده مصرف نکنیم."],
["کار نیک","کارهای خوب انجام دهیم و دیگران را نیز به خوبی و مهربانی دعوت کنیم."]
];
const audioUrl="https://www.roshd.ir/quran/Content/کتاب-گویا-آموزش-قرآن-دوم-دبستان";
let activeSubject="";let activeLesson=0;
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function styles(){if(document.getElementById("g2learningStyle"))return;const s=document.createElement("style");s.id="g2learningStyle";s.textContent='.g2learn{color:#203b61}.g2learn .subgrid,.g2learn .lessonlist{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin:16px 0}.g2learn .subject,.g2learn .lessonbtn{display:flex;gap:12px;align-items:center;text-align:right;background:linear-gradient(140deg,#fff,#f1f7ff);color:#24466f;border:1px solid #dce8f6;border-radius:16px;padding:14px;min-height:82px}.g2learn .subject .ico{font-size:32px}.g2learn .lessonbtn{min-height:76px;align-items:center}.g2learn .lessonbtn>span,.g2learn .subject>span:last-child{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:5px;min-width:0;width:100%;line-height:1.8}.g2learn .lessonbtn b,.g2learn .lessonbtn small,.g2learn .subject b,.g2learn .subject small{display:block;width:100%;line-height:1.8;white-space:normal}.g2learn .lessonbtn b,.g2learn .subject b{font-size:16px;font-weight:800;color:#183d68}.g2learn .lessonbtn small,.g2learn .subject small{font-size:13px;color:#60758e}.g2learn .lessonbody>h2{display:block;margin:4px 0 16px;padding:12px 14px;background:#eaf3ff;border-right:4px solid #2874b9;border-radius:10px;line-height:1.9}.g2learn #g2TabBody h3{display:block;margin:16px 0 10px;padding:9px 12px;background:#f0f6ff;border-radius:9px}.g2learn #g2TabBody>p{display:block;margin:0 0 14px;padding:12px 14px;background:#fff;border:1px solid #e0eaf5;border-radius:10px;line-height:2.1}.g2learn .tabs{display:flex;flex-wrap:wrap;gap:7px;margin:14px 0}.g2learn .tabs button{flex:1;min-width:110px;background:#eaf2ff;color:#24466f;border:1px solid #d5e4f6}.g2learn .tabs button.active{background:#245fa7;color:white}.g2learn .lessonbody{padding:18px;border:1px solid #dce8f6;border-radius:18px;background:#fff;line-height:2}.g2learn .qopt{display:block;width:100%;text-align:right;margin:8px 0;background:#eff5ff;color:#24466f}.g2learn .qopt:disabled{opacity:1}.g2learn .g2quizhead{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px;background:#eef5ff;border-radius:10px}.g2learn .g2progress{height:8px;background:#e3eaf2;border-radius:20px;overflow:hidden;margin:12px 0}.g2learn .g2progress span{display:block;height:100%;background:#2874b9}.g2learn .g2finish{padding:18px;text-align:center;background:#f0f8ff;border-radius:14px}.g2learn #g2next{margin-top:12px}.g2learn #g2next:disabled{opacity:.5;cursor:not-allowed}.g2learn .qopt.good{background:#d8f5e4!important}.g2learn .qopt.bad{background:#ffe1e5!important}.g2learn .surah{padding:14px;margin:10px 0;border:1px solid #dce8f6;border-radius:15px;background:#fbfdff}.g2learn .arabic{font-family:serif;font-size:25px;line-height:2.2;text-align:center;color:#174c78}.g2learn .muted{font-size:14px}@media(max-width:520px){.g2learn .subgrid,.g2learn .lessonlist{grid-template-columns:1fr}}';document.head.appendChild(s)}
function home(box){styles();box.innerHTML='<div class="g2learn"><h2>📚 آموزش‌های پایه دوم</h2><p class="tipbox">هر کتاب را جداگانه انتخاب کن؛ سپس درس موردنظر را باز کن. در هر درس، آموزش، تمرین و نمونه‌سؤال در بخش‌های جدا قرار دارد.</p><div class="subgrid"><button class="subject" data-sub="persian"><span class="ico">📖</span><span><b>فارسی</b><small>۱۷ درس | آموزش، تمرین و آزمون</small></span></button><button class="subject" data-sub="math"><span class="ico">➗</span><span><b>ریاضی</b><small>موضوع‌های اصلی ریاضی دوم</small></span></button><button class="subject" data-sub="science"><span class="ico">🔬</span><span><b>علوم تجربی</b><small>آموزش و فعالیت‌های علمی</small></span></button><button class="subject" data-sub="quran"><span class="ico">📿</span><span><b>آموزش قرآن</b><small>پیام‌های قرآنی و ۱۳ سوره</small></span></button></div><hr><h3>📚 آموزش‌های تکمیلی منتشرشده توسط آموزگار</h3><div id="postList">در حال دریافت آموزش‌های آموزگار...</div></div>';box.querySelectorAll("[data-sub]").forEach(b=>b.onclick=()=>openSubject(box,b.dataset.sub));if(typeof window.loadPosts==="function")window.loadPosts("lesson",box);}
function dataFor(sub){if(sub==="persian")return (typeof grade2Persian!=="undefined"?grade2Persian:[]).map((x,i)=>({title:x[0],learn:x[1],practice:x[6],question:x[3],options:x[4],answer:x[5],skill:x[2]}));return (sub==="math"?math:science).map(x=>({title:x[0],learn:x[1],practice:x[2],question:x[3],options:x[4],answer:x[5]}));}
function openSubject(box,sub){activeSubject=sub;styles();if(sub==="quran"){quranHome(box);return;}const labels={persian:"فارسی",math:"ریاضی",science:"علوم تجربی"};const data=dataFor(sub);box.innerHTML='<div class="g2learn"><button class="backBtn" id="g2subback">⬅ بازگشت به کتاب‌ها</button><h2>'+labels[sub]+' پایه دوم</h2><p class="tipbox">هر درس را جداگانه باز کن و سه بخش آن را به‌ترتیب مطالعه و تمرین کن.</p><div class="lessonlist">'+data.map((x,i)=>'<button class="lessonbtn" data-lesson="'+i+'"><span class="lessonbtn-icon">📘</span><span><b>درس '+(i+1)+' : '+esc(x.title)+'</b><small>بخش‌ها: آموزش، تمرینات و نمونه‌سؤالات</small></span></button>').join("")+'</div><div id="g2OneLesson" class="lessonbody">برای شروع، یکی از درس‌ها را انتخاب کن.</div></div>';box.querySelector("#g2subback").onclick=()=>home(box);box.querySelectorAll("[data-lesson]").forEach(b=>b.onclick=()=>lesson(box,sub,Number(b.dataset.lesson)));}
function buildQuestionBank(sub,i){
 const all=dataFor(sub),x=all[i],others=all.filter((_,j)=>j!==i);
 const distractors=others.map(o=>o.learn).filter(Boolean);
 const answerText=x.learn||x.practice||x.title;
 const bank=[];
 if(x.question&&x.options&&x.options.length){
  bank.push({q:x.question,opts:x.options.slice(),a:Number(x.answer)||0});
 }
 const stems=[
  "کدام توضیح با موضوع «"+x.title+"» ارتباط دارد؟",
  "اگر بخواهی درس «"+x.title+"» را برای دوستت توضیح بدهی، کدام نکته را می‌گویی؟",
  "کدام جمله، مفهوم اصلی این درس را بیان می‌کند؟",
  "برای یادآوری درس «"+x.title+"» کدام گزینه درست است؟",
  "کدام گزینه را باید از این درس به خاطر بسپاری؟",
  "کدام مطلب به آموزش امروز مربوط است؟",
  "در مرور این درس، کدام پاسخ را انتخاب می‌کنی؟"
 ];
 for(let n=0;n<14;n++){
  const wrong1=distractors[(i+n)%distractors.length]||"این مطلب به موضوع درس ارتباطی ندارد.";
  const wrong2=distractors[(i+n+3)%distractors.length]||"این گزینه موضوع دیگری را توضیح می‌دهد.";
  const opts=[answerText,wrong1,wrong2];
  const shift=n%3;const shuffled=opts.slice(shift).concat(opts.slice(0,shift));
  bank.push({q:stems[n%stems.length],opts:shuffled,a:shuffled.indexOf(answerText)});
 }
 return bank.slice(0,15);
}
function renderInteractiveSet(body,sub,i,mode){
 const x=dataFor(sub)[i],bank=buildQuestionBank(sub,i);
 let index=0,score=0,answered=false;
 const count=mode==="practice"?5:15,items=bank.slice(0,count);
 function draw(){
  if(index>=items.length){
   body.innerHTML='<div class="g2finish"><h3>🎉 پایان '+(mode==="practice"?"تمرین":"آزمون")+'</h3><p>پاسخ درست: <b>'+score+'</b> از '+items.length+'</p><p>'+ (score===items.length?"عالی بود! همه را درست پاسخ دادی.": "خوب تلاش کردی؛ آموزش را دوباره مرور کن و یک بار دیگر انجام بده.")+'</p><button id="g2Again">🔁 شروع دوباره</button></div>';
   body.querySelector("#g2Again").onclick=()=>renderInteractiveSet(body,sub,i,mode);return;
  }
  const q=items[index];answered=false;
  body.innerHTML='<div class="g2quizhead"><b>'+(mode==="practice"?"تمرین تعاملی":"نمونه‌سؤالات")+' درس '+(i+1)+'</b><span>سؤال '+(index+1)+' از '+items.length+'</span></div><div class="g2progress"><span style="width:'+((index)/items.length*100)+'%"></span></div><h3>'+esc(q.q)+'</h3><div class="g2answers">'+q.opts.map((o,j)=>'<button class="qopt" data-a="'+j+'">'+["الف","ب","پ","ت"][j]+' ـ '+esc(o)+'</button>').join("")+'</div><p id="g2fb" aria-live="polite"></p><button id="g2next" disabled>'+(index===items.length-1?"دیدن نتیجه":"سؤال بعدی")+' ➜</button>';
  body.querySelectorAll("[data-a]").forEach(btn=>btn.onclick=()=>{
   if(answered)return;answered=true;const ok=Number(btn.dataset.a)===q.a;if(ok)score++;
   body.querySelectorAll("[data-a]").forEach((b,j)=>{b.disabled=true;if(j===q.a)b.classList.add("good");else if(j===Number(btn.dataset.a))b.classList.add("bad")});
   body.querySelector("#g2fb").textContent=ok?"آفرین! پاسخ درست است ⭐":"پاسخ درست: "+q.opts[q.a];
   body.querySelector("#g2next").disabled=false;
  });
  body.querySelector("#g2next").onclick=()=>{index++;draw()};
 }
 draw();
}
function lesson(box,sub,i){
 activeLesson=i;const x=dataFor(sub)[i],p=box.querySelector("#g2OneLesson");
 p.innerHTML='<h2>درس '+(i+1)+' : '+esc(x.title)+'</h2><div class="tabs"><button class="active" data-tab="learn">📖 آموزش</button><button data-tab="practice">✍️ تمرینات تعاملی</button><button data-tab="quiz">🧠 ۱۵ نمونه‌سؤال</button></div><div id="g2TabBody"></div>';
 const body=p.querySelector("#g2TabBody");
 function showLearn(){
  body.innerHTML='<h3>📖 آموزش درس '+(i+1)+' ـ '+esc(x.title)+'</h3><article class="surah"><b>۱. مفهوم اصلی درس</b><p>'+esc(x.learn||"برای این درس توضیح تکمیلی ثبت نشده است.")+'</p></article>'+(x.skill?'<article class="surah"><b>۲. نکته‌ها و مهارت‌های مهم</b><p>'+esc(x.skill)+'</p></article>':'')+'<article class="surah"><b>۳. با هم یاد بگیریم</b><p>'+esc(x.practice||"نکته‌های مهم درس را در دفتر خود بنویس.")+'</p></article><article class="surah"><b>۴. جمع‌بندی</b><p>پس از خواندن آموزش، یک بار نکته‌ی اصلی را با زبان خودت توضیح بده و سپس وارد تمرین تعاملی شو.</p></article><button id="g2ReadLearn">🔊 شنیدن توضیح فارسی</button><p id="g2ReadStatus" class="muted"></p>';
  body.querySelector("#g2ReadLearn").onclick=()=>speak((x.learn||"")+". "+(x.practice||""),body.querySelector("#g2ReadStatus"));
 }
 showLearn();
 p.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{
  p.querySelectorAll("[data-tab]").forEach(t=>t.classList.toggle("active",t===b));
  if(b.dataset.tab==="learn")showLearn();
  if(b.dataset.tab==="practice")renderInteractiveSet(body,sub,i,"practice");
  if(b.dataset.tab==="quiz")renderInteractiveSet(body,sub,i,"quiz");
 });
 p.scrollIntoView({behavior:"smooth",block:"start"});
}
function speak(t,status){if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){if(status)status.textContent="پخش گفتار فارسی در این مرورگر فعال نیست.";return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="fa-IR";u.rate=.88;u.onstart=()=>{if(status)status.textContent="در حال پخش توضیح فارسی…"};u.onend=()=>{if(status)status.textContent="پخش تمام شد."};speechSynthesis.speak(u);}
function quranHome(box){box.innerHTML='<div class="g2learn"><button class="backBtn" id="g2qback">⬅ بازگشت به کتاب‌ها</button><h2>📿 آموزش قرآن پایه دوم</h2><p class="tipbox">در این بخش، مفهوم پیام‌ها به زبان ساده توضیح داده شده و سوره‌های کوتاه کتاب معرفی شده‌اند. برای شنیدن تلاوت واقعی، از کتاب گویای رسمی رشد استفاده کن.</p><p><a href="'+audioUrl+'" target="_blank" rel="noopener">🔊 ورود به کتاب گویای آموزش قرآن دوم در پایگاه رشد</a></p><h3>🌱 پیام‌های قرآنی و توضیح ساده</h3>'+messages.map((m,i)=>'<article class="surah"><b>پیام '+(i+1)+' ـ '+esc(m[0])+'</b><p>'+esc(m[1])+'</p><small>فکر کن: امروز چگونه می‌توانی این پیام را در خانه یا مدرسه انجام دهی؟</small></article>').join("")+'<hr><h3>📖 سوره‌های کوتاه کتاب قرآن دوم</h3><p class="muted">فهرست سوره‌ها مطابق سرفصل‌های کتاب آموزش قرآن دوم است. این توضیحات جایگزین متن و تلاوت کتاب نیستند.</p>'+quran.map((s,i)=>'<article class="surah"><b>سوره '+(i+1)+' ـ '+esc(s[0])+'</b><p>'+esc(s[1])+'</p><button data-qread="'+i+'">🔊 شنیدن توضیح سوره</button><span class="muted" id="qstatus'+i+'"></span></article>').join("")+'<p class="tipbox">توجه: دکمه‌های صوتی داخل این صفحه توضیح فارسی را با صدای دستگاه می‌خوانند، نه تلاوت عربی قرآن. برای تلاوت، از کتاب گویای رسمی استفاده کن.</p></div>';box.querySelector("#g2qback").onclick=()=>home(box);box.querySelectorAll("[data-qread]").forEach(b=>b.onclick=()=>speak(quran[Number(b.dataset.qread)][1],box.querySelector("#qstatus"+b.dataset.qread)));}
window.renderGrade2Learning=home;
})();