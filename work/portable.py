from pathlib import Path
import base64,json
root=Path('gioconda/dist')
def uri(name):
    return 'data:image/svg+xml;base64,'+base64.b64encode((root/name).read_bytes()).decode()
def embed(s):
    return s.replace('<link rel="stylesheet" href="style.css">','<style>'+(root/'style.css').read_text()+'</style>')
home=embed((root/'index.html').read_text())
for name in ['globo.svg','colori.svg','mele.svg','moda.svg']:
    home=home.replace('src="'+name+'"','src="'+uri(name)+'"')
games={key:(root/(key+'.html')).read_text() for key in ['atlante','colorama','frutteto','coppie','personaggi','magie','natale','labirinti']}
games['frutteto']=embed(games['frutteto']).replace('<script src="frutteto.js"></script>','<script>'+(root/'frutteto.js').read_text().replace('mela.svg',uri('mela.svg'))+'</script>')
games['coppie']=embed(games['coppie']).replace('<script src="coppie.js"></script>','<script>'+(root/'coppie.js').read_text()+'</script>')
games['personaggi']=embed(games['personaggi']).replace('<script src="personaggi.js"></script>','<script>'+(root/'personaggi.js').read_text()+'</script>')
games['personaggi']=games['personaggi'].replace('<script src="cosplay3d.js"></script>','<script>'+(root/'cosplay3d.js').read_text()+'</script>')
games['magie']=embed(games['magie'])
for script in ('magie-audio.js','magie.js','cosplay3d.js'):
    games['magie']=games['magie'].replace('<script src="'+script+'"></script>','<script>'+(root/script).read_text()+'</script>')
for image in sorted((root/'dinosauri').glob('*.png')):
    games['coppie']=games['coppie'].replace('dinosauri/'+image.name,'data:image/png;base64,'+base64.b64encode(image.read_bytes()).decode())
games['labirinti']=embed(games['labirinti'])
for script in ('labirinti-arte.js','labirinti.js'):
    games['labirinti']=games['labirinti'].replace('<script src="'+script+'"></script>','<script>'+(root/script).read_text()+'</script>')
for image in sorted((root/'figure').glob('*.png')):
    path='figure/'+image.name
    data='data:image/png;base64,'+base64.b64encode(image.read_bytes()).decode()
    games['coppie']=games['coppie'].replace(path,data)
    games['labirinti']=games['labirinti'].replace(path,data)
    home=home.replace(path,data)
games['natale']=embed(games['natale'])
for script in ('natale-arte.js','natale-musica.js','natale.js'):
    games['natale']=games['natale'].replace('<script src="'+script+'"></script>','<script>'+(root/script).read_text()+'</script>')
for image in sorted((root/'natale-sfondi').glob('*.jpg')):
    path='natale-sfondi/'+image.name
    data='data:image/jpeg;base64,'+base64.b64encode(image.read_bytes()).decode()
    games['natale']=games['natale'].replace(path,data)
    home=home.replace(path,data)
payload=json.dumps(games,ensure_ascii=False).replace('<',r'\u003c')
home=home.replace('const games=', 'const pages='+payload+';\nconst games=').replace("frame.src=id+'.html'","frame.srcdoc=pages[id]")
Path('outputs/Gioconda.html').write_text(home)
