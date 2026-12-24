"""Skleja grę w jeden plik HTML: makieta do pokazania przed wydaniem. Użycie: python3 tools/makieta.py PLIK.html [misja-1]
Drugi argument to adres, od którego gra zaczyna, gdy w pasku nie ma #."""
import base64, json, os, pathlib, re, sys
cel = pathlib.Path(sys.argv[1]).resolve()
os.chdir(pathlib.Path(__file__).resolve().parent.parent)
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
IM={f[:-4]:'data:image/svg+xml;base64,'+b64('img/'+f) for f in os.listdir('img')}
AU={f[:-4]:'data:audio/mpeg;base64,'+b64('audio/'+f) for f in os.listdir('audio')}
js='const MODS={};const IMG=%s,AUD=%s;\n'%(json.dumps(IM),json.dumps(AU))
for m in ['robot','lines','sfx','alebob','sceny','rysunki','fizyka','chemia','matma','historie','mineraly','promienie','skamienialosci','podejrzane','detektyw','kosmos','zycie','fizyka2','chemia2','matma2','ziemia2','lab','lemoniada','misje','app']:
    t=open(m+'.js').read()
    ex=re.findall(r'^export (?:const|let|class|function|async function) (\w+)',t,re.M)
    t=re.sub(r'^export ','',t,flags=re.M)
    t=re.sub(r"^import \* as (\w+) from '\./(\w+)\.js';",r'const \1 = MODS.\2;',t,flags=re.M)
    t=re.sub(r"^import \{(.*?)\} from '\./(\w+)\.js';",lambda k:'const {%s} = MODS.%s;'%(k[1].replace(' as ',': '),k[2]),t,flags=re.M)
    t=t.replace('src="img/${n}.svg"','src="${IMG[n]}"').replace('`audio/${id}.mp3`','AUD[id]').replace('src: `img/${n}.svg`','src: IMG[n]')
    t=re.sub(r'src="img/([\w-]+)\.svg"',r'src="${IMG["\1"]}"',t)
    t='\n'.join(re.sub(r"'([^'`]*\$\{IMG[^']*)'",r'`\1`',l) if '${IMG["' in l and '`' not in l else l for l in t.split('\n'))
    if m=='app' and len(sys.argv)>2: t=t.replace('location.hash.match(','(location.hash||%s).match('%json.dumps('#'+sys.argv[2]))
    js+='MODS.%s=(()=>{\n%s\nreturn {%s};})();\n'%(m,t,','.join(ex))
h=open('index.html').read()
h=h.replace('<link rel="stylesheet" href="style.css">','<style>'+open('style.css').read()+'</style>').replace('<script type="module" src="app.js"></script>','<script type="module">'+js+'</script>')
h=re.sub(r'(src|href)="img/([\w-]+)\.svg"',lambda k:'%s="%s"'%(k[1],IM[k[2]]),h)
cel.write_text(h)
print(cel, len(h))
