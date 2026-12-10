from pathlib import Path
p=Path('index.html')
s=Path('v2.html').read_text()
s=s[:s.index('const atlas=')]+Path('actors.js').read_text()+s[s.index('const family='):]
s=s.replace('function icon(',Path('objects.js').read_text()+'function icon(').replace(' switch(k){',' if(objectFrames[k]&&inventoryArt.naturalWidth){drawObject(k);c.restore();return}\n switch(k){')
s=s.replace('a.width=a.height=24;c=a.getContext(\'2d\');icon(k);c=old;return a',"""a.width=a.height=96;function paint(){let previous=c;c=a.getContext('2d');c.setTransform(4,0,0,4,0,0);c.clearRect(0,0,24,24);icon(k);c=previous}paint();if(objectFrames[k]&&!inventoryArt.naturalWidth)inventoryArt.addEventListener('load',paint,{once:true});return a""")
s=s.replace("function finish(n,k){","function finish(n,k){smileUntil=t+1.6;reach=0;").replace("if(h){face=h.x>=s.x?1:-1;reach=t+.39;h.fn()}","if(h){face=h.x>=s.x?1:-1;reach=h.y>250?t+.39:0;h.fn()}").replace('x+18*dir,y-44','x+18*dir,y-(n===1?41:94)').replace("if(s.done[n]&&s.done[n]!=='heart')","if(s.done[n]&&s.done[n]!=='heart'&&!(n===2&&s.done[n]==='flower'||n===3&&s.done[n]==='picture'))")
s=s.replace('s.x=s.r===2?118:419','s.x=s.r===2?111:426').replace('hugUntil=0;close()','hugUntil=smileUntil=0;close()')
p.write_text(s)
