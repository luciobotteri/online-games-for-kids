import base64,pathlib as p
root=p.Path(__file__).resolve().parents[2]
src=root/'work/casa'
html=(src/'index.html').read_text()
for i,n in enumerate((src/'rooms').read_text().split()):
 html=html.replace('ROOM'+str(i), 'data:image/png;base64,'+base64.b64encode((root/'generated_images'/n).read_bytes()).decode())
for key in ('hero','family','items'):
 html=html.replace(key.upper()+'_PNG','data:image/png;base64,'+base64.b64encode((root/'generated_images'/(src/key).read_text().strip()).read_bytes()).decode())
(root/'outputs/Casa-nostra.html').write_text(html)
