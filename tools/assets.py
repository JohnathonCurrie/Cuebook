import io, json, tarfile, urllib.request, pathlib, wave
from PIL import Image, ImageDraw
import numpy as np
root=pathlib.Path('app/web')
def package(name):
    info=json.load(urllib.request.urlopen('https://registry.npmjs.org/'+name+'/latest'))
    return tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen(info['dist']['tarball']).read()),mode='r:gz')
icons=package('lucide-static')
names='book-open audio-lines mic-vocal music music-2 list-music speech guitar drum radio waves audio-waveform settings sliders-horizontal library bookmark search plus copy check x arrow-right arrow-left chevron-right chevron-down headphones play pause volume-2 heart sparkle star circle-help circle-check circle-alert undo-2 trash-2 pen-line pencil rotate-ccw download external-link file-text message-circle messages-square folder-open panel-left keyboard clock history heart-pulse wand-sparkles lightbulb layers list-filter align-left list-start list-end repeat repeat-2 quote type text-cursor circle-stop skip-forward shuffle headphones piano disc-3 mic activity gauge wind move-horizontal link wrench blend refresh-cw monitor save square-pen notebook-pen list-plus layout-grid circle-play user round-corner badge-check circle-plus clipboard-paste folder input waveform speaker arrow-up-right zap circle-dashed tags book-marked list-checks radio-tower highlighter compass flask-conical volume-x'.split()
data={}
for n in names:
    try: s=icons.extractfile('package/icons/'+n+'.svg').read().decode()
    except KeyError: continue
    data[n]=s[s.find('>',s.index('<svg'))+1:s.index('</svg>')].strip()
(root/'icons.js').write_text('const icons='+json.dumps(data)+';',encoding='utf8')
print(set(names)-set(data))
(root/'lucide-license.txt').write_bytes(icons.extractfile('package/LICENSE').read())
font=package('@fontsource-variable/dm-sans')
(root/'dm.woff2').write_bytes(font.extractfile('package/files/dm-sans-latin-wght-normal.woff2').read())
(root/'font-license.txt').write_bytes(font.extractfile('package/LICENSE').read())
im=Image.new('RGBA',(512,512))
d=ImageDraw.Draw(im)
d.rounded_rectangle((10,10,502,502),radius=130,fill='#ff896c')
for x,h in [(104,84),(180,206),(256,326),(332,164),(408,80)]:
    d.rounded_rectangle((x-23,256-h/2,x+23,256+h/2),radius=23,fill='#211817')
im.save('app/Cuebook.ico',sizes=[(s,s) for s in [16,24,32,48,64,128,256]])
im.resize((96,96),Image.Resampling.LANCZOS).save(root/'logo.png')
with wave.open('On-the-Dial.wav') as audio:
    sig=np.frombuffer(audio.readframes(audio.getnframes()),'<i2').astype('float32')
    peaks=[float(np.sqrt(np.mean(p**2))) for p in np.array_split(sig,240)]
    (root/'peaks.js').write_text('const peaks='+json.dumps([round(x/max(peaks)*100) for x in peaks])+';')
