// يبني نسخة التطبيق (www/) من صفحة البوابة games/baloot.html، فيبقى المصدر واحدًا.
import fs from 'node:fs';
import path from 'node:path';
import {buildSync} from 'esbuild';
const here=import.meta.dirname,out=path.join(here,'www');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'fonts'),{recursive:true});
let h=fs.readFileSync(path.join(here,'../../games/baloot.html'),'utf8');
const ver=JSON.parse(fs.readFileSync(path.join(here,'package.json'))).version;
// كل تعديل يجب أن يجد مكانه، وإلا يتوقف البناء بدل إخراج نسخة ناقصة
const sub=(name,from,to)=>{const n=h.split(from).length-1;if(n!==1)throw new Error(`${name}: found ${n} matches`);h=h.replace(from,()=>to)};
const cut=(name,a,b,to)=>{const i=h.indexOf(a),j=h.indexOf(b,i);if(i<0||j<0)throw new Error(name);h=h.slice(0,i)+to+h.slice(j+b.length)};

cut('fonts','<link rel="preconnect" href="https://fonts.googleapis.com">','rel="stylesheet">','<link rel="stylesheet" href="fonts.css">');
cut('meta','<meta name="claude:search"','">\n','');
sub('css','input{font:inherit}','input{font:inherit}\nbody{-webkit-user-select:none;user-select:none;touch-action:manipulation}input,select{-webkit-user-select:text;user-select:text}');
sub('native','<script>\n{\nconst KEY=','<script src="native.js"></script>\n<script>\n{\nconst KEY=');
cut('warn','جوالك ما فيه صوت عربي','الصوت العربي.','جوالك ما فيه قارئ صوت عربي، فيكتفي التطبيق بنغمة التنبيه. لتفعيل القراءة: ثبّت محرك نطق يدعم العربية، واجعله الافتراضي من إعدادات الجوال ← تحويل النص إلى كلام، ثم أغلق التطبيق وافتحه من جديد.');
// رموز ظهر الورقة لا تظهر في خطوط كثير من الجوالات
h=h.replaceAll('🂠','♠').replaceAll(' 🂫','');
// إصلاح: اللاعب الذي يطلع له الولد كان يختفي (تعارض مع نافذة الفوز)، وترتيب النتيجة في السجل
for(const [a,b] of [[".seat.win .nm{",".seat.jk .nm{"],["s=>s.classList.remove('win')","s=>s.classList.remove('jk')"],[").classList.add('win');vib()",").classList.add('jk');vib()"],['<span style="color:var(--A)">${h.tot.a}</span> - <span style="color:var(--B)">${h.tot.b}</span>','<span style="color:var(--B)">${h.tot.b}</span> - <span style="color:var(--A)">${h.tot.a}</span>']])if(h.includes(a))sub('fix',a,b);
sub('appcard','<div class="card">\n    <h3>إعادة الضبط</h3>',`<div class="card">
    <h3>التطبيق</h3>
    <div class="lbl">إبقاء الشاشة مضاءة أثناء اللعب</div>
    <div class="seg" id="segAwake"><button data-v="1">مفعّل</button><button data-v="0">متوقف</button></div>
    <div style="color:var(--muted);font-size:13px;margin-top:12px">كل بياناتك محفوظة في جوالك فقط، ويعمل التطبيق بدون إنترنت. الإصدار <span class="num">${ver}</span></div>
  </div>
  <div class="card">
    <h3>إعادة الضبط</h3>`);
if(/https?:\/\//.test(h))throw new Error('external url left in page');
fs.writeFileSync(path.join(out,'index.html'),h);
// مقاطع صوت أبو سعود
fs.cpSync(path.join(here,'../../games/baloot-voice'),path.join(out,'baloot-voice'),{recursive:true});

let css='';
for(const [fam,pkg,ws] of [['Tajawal','tajawal',[400,500,700,800,900]],['Reem Kufi','reem-kufi',[500,700]]])
  for(const w of ws)for(const [s,range] of [['arabic','U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC'],['latin','U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD']]){
    const f=`${pkg}-${s}-${w}-normal.woff2`;
    fs.copyFileSync(path.join(here,'node_modules/@fontsource',pkg,'files',f),path.join(out,'fonts',f));
    css+=`@font-face{font-family:'${fam}';font-weight:${w};font-display:block;src:url(fonts/${f}) format('woff2');unicode-range:${range}}\n`;
  }
fs.writeFileSync(path.join(out,'fonts.css'),css);
buildSync({entryPoints:[path.join(here,'src/native.js')],outfile:path.join(out,'native.js'),bundle:true,minify:true,format:'iife',target:'chrome80'});
console.log('www ready');
