import {Capacitor} from '@capacitor/core';
import {App} from '@capacitor/app';
import {TextToSpeech} from '@capacitor-community/text-to-speech';
import {KeepAwake} from '@capacitor-community/keep-awake';

const native=Capacitor.isNativePlatform();

/* WebView أندرويد لا يدعم speechSynthesis، فنوفّره بقارئ الجوال نفسه */
if(native){
  let voices=[],lang=null,gen=0,chain=Promise.resolve(),warned=false;
  const synth={
    onvoiceschanged:null,
    getVoices:()=>voices,
    cancel(){gen++;chain=TextToSpeech.stop().catch(()=>{})},
    speak(u){
      const g=gen,run=async()=>{
        if(g!==gen)return;
        if(!lang){
          if(!warned){warned=true;if(window.toast)window.toast('جوالك ما فيه قارئ صوت عربي — التفاصيل في الإعدادات')}
        }else{
          const v=u.voice&&voices.find(x=>x.voiceURI===u.voice.voiceURI);
          try{await TextToSpeech.speak({text:u.text,lang,rate:+u.rate||1,pitch:+u.pitch||1,voice:v?v.idx:-1})}catch(e){}
        }
        if(g===gen&&u.onend)u.onend();
      };
      chain=chain.then(run,run);
    }
  };
  Object.defineProperty(window,'speechSynthesis',{value:synth,configurable:true});
  window.SpeechSynthesisUtterance=function(t){this.text=t;this.lang='ar-SA';this.rate=1;this.pitch=1;this.voice=null;this.onend=this.onerror=null};

  // محرك القراءة يحتاج لحظات ليجهز بعد فتح التطبيق
  const probe=async()=>{
    for(let i=0;i<12&&!lang;i++){
      for(const l of ['ar-SA','ar','ar-EG','ar-AE']){
        try{if((await TextToSpeech.isLanguageSupported({lang:l})).supported){lang=l;break}}catch(e){}
      }
      if(!lang)await new Promise(r=>setTimeout(r,700));
    }
    if(!lang)return;
    try{
      const r=await TextToSpeech.getSupportedVoices();
      voices=(r.voices||[]).map((v,idx)=>({...v,idx})).filter(v=>/^ar/i.test(v.lang)).map((v,i)=>({...v,name:`صوت عربي ${i+1}${v.localService?'':' — يحتاج إنترنت'}`}));
      // الأصوات التي تعمل بلا إنترنت أولًا
      voices.sort((a,b)=>(b.localService?1:0)-(a.localService?1:0));
    }catch(e){}
    if(!voices.length)voices=[{voiceURI:'system-ar',name:'صوت الجوال العربي',lang,idx:-1,localService:true}];
    if(synth.onvoiceschanged)synth.onvoiceschanged();
  };
  probe();

  // زر الرجوع: يغلق النافذة المفتوحة، ثم يرجع لشاشة اللعبة، ثم يصغّر التطبيق
  App.addListener('backButton',()=>{
    const q=s=>document.querySelector(s);
    if(q('#dlg.on'))return q('#dlg').classList.remove('on');
    if(q('#win.on'))return q('#wClose').click();
    if(q('#sheet.on'))return q('#sClose').click();
    if(!q('#v-game.on'))return q('.nav button[data-v="game"]').click();
    App.minimizeApp();
  });
}

const K='baloot_awake';
const isOn=()=>{try{return localStorage.getItem(K)==='1'}catch(e){return false}};
const apply=()=>{
  document.querySelectorAll('#segAwake button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='1')===isOn()));
  if(native)(isOn()?KeepAwake.keepAwake():KeepAwake.allowSleep()).catch(()=>{});
};
document.querySelector('#segAwake').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  try{localStorage.setItem(K,b.dataset.v)}catch(err){}
  apply();
});
apply();
