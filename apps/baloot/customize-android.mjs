// يضبط مشروع أندرويد بعد إنشائه: الاسم والألوان والأيقونة والأذونات والإصدار
import fs from 'node:fs';
import path from 'node:path';
const here=import.meta.dirname,A=path.join(here,'android/app'),M=path.join(A,'src/main');
const [ma,mi,pa]=JSON.parse(fs.readFileSync(path.join(here,'package.json'))).version.split('.').map(Number);
const edit=(f,...subs)=>{let t=fs.readFileSync(f,'utf8');for(const [a,b] of subs){if(!t.includes(a))throw new Error(`${f}: ${a}`);t=t.replace(a,()=>b)}fs.writeFileSync(f,t)};
const w=(f,t)=>{f=path.join(M,'res',f);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,t)};
edit(path.join(A,'build.gradle'),['versionCode 1',`versionCode ${ma*10000+mi*100+pa}`],['versionName "1.0"',`versionName "${ma}.${mi}.${pa}"`]);
edit(path.join(M,'AndroidManifest.xml'),
  ['android:allowBackup="true"','android:allowBackup="false"'],
  ['android:launchMode="singleTask"','android:launchMode="singleTask"\n            android:screenOrientation="portrait"'],
  ['<uses-permission android:name="android.permission.INTERNET" />','<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.VIBRATE" />']);
const X='<?xml version="1.0" encoding="utf-8"?>\n';
w('values/brand.xml',X+'<resources>\n  <color name="brand">#05201A</color>\n</resources>\n');
w('values/styles.xml',X+`<resources>
  <style name="AppTheme" parent="Theme.AppCompat.NoActionBar">
    <item name="android:windowBackground">@color/brand</item>
  </style>
  <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.NoActionBar">
    <item name="android:windowBackground">@color/brand</item>
    <item name="android:statusBarColor">@color/brand</item>
    <item name="android:navigationBarColor">@color/brand</item>
  </style>
  <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
    <item name="windowSplashScreenBackground">@color/brand</item>
    <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>
    <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
  </style>
</resources>
`);
fs.rmSync(path.join(M,'res/values/ic_launcher_background.xml'));
w('drawable/ic_launcher_background.xml',X+`<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
  <gradient android:type="radial" android:centerX="50%" android:centerY="40%" android:gradientRadius="75%p" android:startColor="#1D7A5D" android:endColor="#05201A"/>
</shape>
`);
for(const n of ['ic_launcher','ic_launcher_round'])w(`mipmap-anydpi-v26/${n}.xml`,X+`<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@drawable/ic_launcher_background"/>
  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`);
for(const d of ['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi'])for(const n of ['ic_launcher','ic_launcher_round','ic_launcher_foreground'])
  fs.copyFileSync(path.join(here,'icon',`${n}-${d}.png`),path.join(M,'res',`mipmap-${d}`,`${n}.png`));
for(const f of fs.readdirSync(path.join(M,'res')).filter(f=>/^drawable/.test(f))){const p=path.join(M,'res',f,'splash.png');if(fs.existsSync(p))fs.rmSync(p)}
fs.rmSync(path.join(M,'res/drawable-v24'),{recursive:true,force:true});
console.log('android ready');
