# يرسم الأيقونة (بستوني ذهبي فيه علامات عدّ) ويصدّر كل المقاسات
import os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
def spade(s):  # داخل مربع 108
    return f'''<g transform="translate(54 54) scale({s}) translate(-54 -54)">
<path fill="url(#g)" d="M54 20C50 31 25 43 25 61c0 10 7.500 16.500 15.500 16.500 4.800 0 8.700-2.200 11-5.800C51.300 78 49 84 43.500 88h21C59 84 56.700 78 56.500 71.700c2.300 3.600 6.200 5.800 11 5.800C75.500 77.500 83 71 83 61 83 43 58 31 54 20Z"/>
<g stroke="#0b3a2d" stroke-width="3.300" stroke-linecap="round"><path d="M42.500 50v17M50.200 48v19M57.900 48v19M65.600 50v17"/><path d="M36.500 64.500L71.500 52"/></g></g>'''
DEF='<defs><linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1"><stop stop-color="#fbeab8"/><stop offset=".55" stop-color="#dfb964"/><stop offset="1" stop-color="#b98a35"/></linearGradient><radialGradient id="b" cx=".5" cy=".4" r=".75"><stop stop-color="#1d7a5d"/><stop offset="1" stop-color="#05201a"/></radialGradient></defs>'
def svg(kind):
    bg={'fg':'','sq':'<rect x="4" y="4" width="100" height="100" rx="22" fill="url(#b)"/>','ro':'<circle cx="54" cy="54" r="50" fill="url(#b)"/>','full':'<rect width="108" height="108" fill="url(#b)"/>'}[kind]
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="100%" height="100%">{DEF}{bg}{spade({"fg":.80,"sq":1.08,"ro":1.0,"full":1.08}[kind])}</svg>'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def shot(kind,px,name):
        g=b.new_page(viewport={'width':px,'height':px})
        g.set_content(f'<style>*{{margin:0}}svg{{display:block}}</style>{svg(kind)}')
        g.screenshot(path=f'{D}/{name}.png',omit_background=True);g.close()
    for d,m in dict(mdpi=1,hdpi=1.5,xhdpi=2,xxhdpi=3,xxxhdpi=4).items():
        shot('sq',int(48*m),f'ic_launcher-{d}');shot('ro',int(48*m),f'ic_launcher_round-{d}');shot('fg',int(108*m),f'ic_launcher_foreground-{d}')
    shot('full',512,'store-512');shot('sq',432,'preview')
    b.close()
