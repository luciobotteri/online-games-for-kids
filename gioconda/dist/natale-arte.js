const christmasArt=(()=>{
  const trees=[
    ['Abete classico','#267359',1,5],['Pino slanciato','#477d5b',.76,6],
    ['Abete innevato','#348475',1.05,5,'snow'],['Abete blu','#408ca6',.98,5],
    ['Albero rosa','#bd6596',.94,5],['Abete dorato','#c79a4d',1.11,4],
    ['Abete bianco','#c8dfe4',.99,5,'snow'],['Albero a spirale','#9966a3',.93,6,'spiral'],
    ['Palma','#518b57',1,0,'palm'],['Quercia','#477756',1,0,'oak'],
    ['Olivo','#7c8f60',1,0,'olive'],['Cactus','#4e9d76',1,0,'cactus'],
    ['Gelato gigante','#e985a6',1,0,'ice'],['Mela gigante','#cb4d50',1,0,'apple']
  ];
  const backgrounds=['Baita col camino','Bosco con aurora','Paese di pan di zenzero','Officina dei giocattoli','Borgo natalizio','Palazzo di ghiaccio','Cucina dei Cratchit','Vicolo nella neve','Cappella a lume di candela','Soffitta sotto la luna'];
  const catalogue=[
    ['palle','Palline',[
      ['Pallina','ball','#d9434e'],['Pallina a righe','stripe','#d5647f'],['Pallina a pois','dot','#7868ce'],
      ['Pallina preziosa','gem','#ffbf57'],['Goccia','drop','#60b6ac'],['Pigna','pine','#855d45'],
      ['Cuore','heart','#ee7a90'],['Fiocco di neve','snowflake','#a9eaff'],
      ['Luna','moon','#f8cb6c'],['Stellina','star','#ffcc67'],['Perla','ball','#ecdfd0'],['Globo terrestre','globe','#4b9db6']
    ]],
    ['classici','Addobbi',[
      ['Fiocco','bow','#ce4148'],['Campana','bell','#e8a648'],['Bastoncino','candy','#d74559'],
      ['Casetta di biscotto','house','#bd7449'],['Omino di zenzero','ginger','#b56b42'],
      ['Calza','stocking','#ba3449'],['Angioletto','angel','#f4e3b4'],['Uccellino','bird','#dc7772'],
      ['Petali di Natale','flower','#d4375b'],['Agrifoglio','holly','#397850'],
      ['Tamburo','drum','#b74e52'],['Schiaccianoci','nut','#b74951'],['Slitta','sled','#9d4537'],
      ['Caramella','sweet','#e28ba8'],['Panettone','panettone','#b97848'],['Pandoro','pandoro','#d6a049'],['Pupazzo di neve','snowman','#e6f4fb'],['Renna','deer','#a3684a'],
      ['Biscotto stellato','cookie','#d09759'],['Lanterna','lantern','#a47747']
    ]],
    ['luci','Luci',[
      ['Luce calda','light','#fac36b'],['Luce ghiaccio','light','#91d6f5'],['Luce rosa','light','#f88fc1'],
      ['Luce verde','light','#90ed9e'],['Luce blu','light','#6da0ff'],
      ['Filo dorato','string','#ffcb66'],['Filo arcobaleno','rainbow','#ff92b7'],
      ['Filo ghiaccio','string','#b4ecff'],['Candelina','candle','#f9d79c'],
      ['Microstelle','fairy','#ffeab7']
    ]],
    ['festoni','Festoni',[
      ['Collana di perle','pearls','#e8c1a6'],['Nastro di velluto','ribbon','#a72f42'],
      ['Festone argentato','tinsel','#bacddd'],['Ghirlanda','wreath','#458466'],
      ['Festone dorato','tinsel','#edb955'],['Catena di carta','chain','#8774c4'],['Pupazzi in fila','parade','#ca694c']
    ]],
    ['puntali','Puntali',[
      ['Stella cometa','comet','#ffcb61'],['Stella a spicchi','star','#f0b858'],['Angelo dorato','angel','#eec485'],
      ['Puntale di cristallo','spire','#93d7ec'],['Fiocco gigante','bow','#b93750'],['Cappello di Babbo','santa','#d74450']
    ]],
    ['regali','Regali e scena',[
      ['Pacco quadrato','gift','#c83d54'],['Pacco lungo','rectgift','#388481'],['Scatola tonda','hatbox','#9476b5'],
      ['Sacchetto','sack','#ab7151'],['Orsetto','bear','#b6855d'],['Trenino','train','#c74455'],['Palla di neve','snowball','#d5f1fb'],
      ['Cavallo a dondolo','horse','#b47958'],['Tappeto','rug','#a6595b'],['Mucchio di neve','drift','#d2eef5'],
      ['Scatola giocattoli','toybox','#b7814d'],['Pacco a stelle','giftstar','#395d8b'],['Babbo Natale','santaToy','#c53d48'],
      ['Pinguino','penguin','#485c74'],['Sci','skis','#be4e56'],['Elfo','elf','#467c69'],['Befana','befana','#765778']
    ]],
    ['presepe','Presepe',[
      ['Capanna','stable','#ac7854'],['Culla','cradle','#c39965'],['Pastore','shepherd','#92836e'],
      ['Pecorella','sheep','#eadac6'],['Asinello','donkey','#99868a'],['Re magio','king','#986a9f']
    ]]
  ].map(([key,title,entries])=>({key,title,entries:entries.map(([name,shape,color],i)=>({key:key+i,group:key,name,shape,color}))}));
  const twopi=Math.PI*2;
  const rand=(n)=>{const f=Math.sin(981.67*n+13.41)*13943.581;return f-Math.floor(f)};
  function tint(hex,amount){
    const value=parseInt(hex.slice(1),16);
    const rgb=[value>>16,(value>>8)&255,value&255].map(channel=>Math.max(0,Math.min(255,Math.round(channel+(amount>=0?(255-channel):channel)*amount))));
    return '#'+rgb.map(channel=>channel.toString(16).padStart(2,'0')).join('');
  }
  function poly(ctx,points,color){
    ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function ellipse(ctx,x,y,rx,ry,c){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,twopi);ctx.fillStyle=c;ctx.fill();
  }
  function line(ctx,points,c,w){
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
  }
  function pear(ctx,x,y,rx,ry,color){
    const gradient=ctx.createRadialGradient(x-.32*rx,y-.4*ry,1,x,y,Math.max(rx,ry)*1.12);
    gradient.addColorStop(0,tint(color,.67));gradient.addColorStop(.42,color);gradient.addColorStop(1,tint(color,-.56));
    ellipse(ctx,x,y,rx,ry,gradient);
  }
  function roundBox(ctx,x,y,w,h,r,c){
    ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
    ctx.fillStyle=c;ctx.fill();
  }
  function goldCap(ctx,y=-19){
    roundBox(ctx,-6,y-2,12,7,2,'#d7ad60');
    ctx.beginPath();ctx.arc(0,y-4,4,0,twopi);ctx.strokeStyle='#ffdfa1';ctx.lineWidth=1.5;ctx.stroke();
  }
  function star(ctx,x,y,r,color,n=5){
    const points=[];
    for(let i=0;i<2*n;i++){const a=i*Math.PI/n-Math.PI/2,sz=i%2?r*.42:r;points.push([x+Math.cos(a)*sz,y+Math.sin(a)*sz])}
    poly(ctx,points,tint(color,-.16));
    for(let i=0;i<n;i++)poly(ctx,[[x,y],points[2*i],points[(2*i+1)%(2*n)]],tint(color,.4));
  }
  function fleck(ctx,x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,tint(color,.75));g.addColorStop(.23,tint(color,.10));g.addColorStop(1,color+'00');
    ellipse(ctx,x,y,r,r,g);
  }
  function fantasyTree(ctx,kind,c){
    if(kind==='palm'){
      const bark=ctx.createLinearGradient(-38,0,28,0);
      bark.addColorStop(0,'#614438');bark.addColorStop(.7,'#b5865e');bark.addColorStop(1,'#674833');
      ctx.beginPath();ctx.moveTo(-26,219);ctx.bezierCurveTo(-4,99,-16,48,7,-115);
      ctx.lineTo(32,-111);ctx.bezierCurveTo(13,25,11,101,16,220);ctx.closePath();
      ctx.fillStyle=bark;ctx.fill();
      for(let y=-78;y<215;y+=18){
        const x=14-(y+78)*.061;
        line(ctx,[[x-13,y-3],[x+5,y+5],[x+14,y]],'#644639',2.4);
      }
      for(let i=0;i<8;i++){
        const side=i%2===0?-1:1, stretch=101+Math.floor(i/2)*26, fall=(i-3.5)*12;
        const g=ctx.createLinearGradient(0,-143,side*stretch,-42+fall);
        g.addColorStop(0,tint(c,-.37));g.addColorStop(.38,tint(c,.34));g.addColorStop(1,tint(c,-.30));
        ctx.beginPath();ctx.moveTo(20,-110);
        ctx.bezierCurveTo(side*29,-209+fall,side*stretch,-175+fall,side*stretch,-35+fall);
        ctx.bezierCurveTo(side*stretch*.69,-119+fall,side*44,-116+fall,20,-110);
        ctx.fillStyle=g;ctx.fill();ctx.save();ctx.clip();
        for(let j=1;j<=12;j++){
          const t=j/13;
          const x=side*stretch*t,y=-128+fall+(t-.49)**2*150;
          line(ctx,[[x-18*side,y-23],[x,y+1],[x+12*side,y+25]],tint(c,-.22),2);
        }
        ctx.restore();
      }
      for(let j=0;j<3;j++)pear(ctx,7+j*15,-98+j%2*13,12,16,'#996949');
      return;
    }
    if(kind==='oak'||kind==='olive'){
      roundBox(ctx,-23,10,46,207,11,'#795441');
      for(const side of [-1,1])line(ctx,[[0,93],[side*41,30],[side*81,-19]],'#78513d',18);
      for(let i=0;i<14;i++){
        const a=i*2.399,r=Math.sqrt(i/14);
        const x=Math.cos(a)*110*r,y=-69+Math.sin(a)*97*r;
        pear(ctx,x,y,kind==='olive'?71:80,kind==='olive'?57:69,i%3===0?c:i%3===1?tint(c,.13):tint(c,-.13));
      }
      if(kind==='olive')for(let i=0;i<17;i++)pear(ctx,(rand(i*17)-.5)*238,-155+rand(i*21)*150,4.7,7,'#485444');
      return;
    }
    if(kind==='cactus'){
      roundBox(ctx,-53,-177,109,365,45,c);
      const vertical=ctx.createLinearGradient(-58,0,59,0);
      vertical.addColorStop(0,tint(c,-.38));vertical.addColorStop(.43,tint(c,.19));vertical.addColorStop(1,tint(c,-.44));
      roundBox(ctx,-53,-177,109,365,45,vertical);
      for(const s of [-1,1]){
        ctx.save();ctx.scale(s,1);
        line(ctx,[[48,34],[104,34],[123,12],[123,-66]],tint(c,-.28),49);
        line(ctx,[[48,31],[100,31],[122,8],[122,-69]],c,39);
        line(ctx,[[104,38],[127,13],[128,-62]],tint(c,.38),2.6);ctx.restore();
      }
      for(let x=-28;x<=28;x+=13)line(ctx,[[x,-149],[x*.87,-79],[x,99],[x*.75,168]],tint(c,.32),2);
      for(let i=0;i<3;i++)pear(ctx,-19+i*17,-174+(i%2)*7,9,13,'#ec7ba4');
      poly(ctx,[[-73,141],[73,141],[59,216],[-59,216]],'#ab684e');
      roundBox(ctx,-76,132,152,23,9,'#d58b68');return;
    }
    if(kind==='ice'){
      const g=ctx.createLinearGradient(-111,0,84,0);
      g.addColorStop(0,'#945332');g.addColorStop(.48,'#dfa96e');g.addColorStop(1,'#a8663b');
      poly(ctx,[[-128,-36],[126,-36],[13,233],[-10,233]],g);
      ctx.save();ctx.clip();
      for(let i=-6;i<7;i++){
        line(ctx,[[i*30,-51],[i*30+161,244]],'#9c5e3b8f',3);
        line(ctx,[[i*30,-51],[i*30-161,244]],'#f6c995a8',3);
      }
      ctx.restore();
      pear(ctx,0,-94,124,111,c);
      for(let i=-5;i<=5;i++)pear(ctx,i*21,-30+rand(i)*13,17,17,c);
      for(let i=0;i<11;i++)ellipse(ctx,(rand(i*9)-.5)*142,-157+rand(i*7)*94,3.8,2.1,tint(c,.53));
      return;
    }
    pear(ctx,-66,164,43,47,tint(c,-.20));
    pear(ctx,66,164,43,47,tint(c,-.20));
    pear(ctx,-50,-15,106,177,c);pear(ctx,49,-16,104,181,c);
    pear(ctx,-57,-85,64,69,c);
    line(ctx,[[0,-165],[-8,-185],[7,-231]],'#754832',15);
    ctx.save();ctx.translate(42,-203);ctx.rotate(-.43);
    pear(ctx,0,0,47,17,'#5b9763');line(ctx,[[-39,0],[34,0]],'#9dc77d',2);ctx.restore();
    ellipse(ctx,-94,-87,17,38,'#fff8df55');
  }
  function tree(ctx,item,type){
    const [,base,width,layers,style]=trees[type];
    const c=item.color||base;
    ctx.save();ctx.translate(item.x,item.y);ctx.rotate(item.angle*Math.PI/180);ctx.scale(item.size*width,item.size);
    ellipse(ctx,0,230,174,21,'#10172245');
    if(!layers){fantasyTree(ctx,style,c);ctx.restore();return;}
    const wood=ctx.createLinearGradient(-24,0,20,0);
    wood.addColorStop(0,'#392820');wood.addColorStop(.57,'#876044');wood.addColorStop(1,'#482b21');
    roundBox(ctx,-21,150,42,78,7,wood);
    pear(ctx,0,216,39,14,'#745046');
    for(let k=layers-1;k>=0;k--){
      const u=k/(layers-1), w=48+u*138, bottom=-97+u*287, top=-232+u*239;
      const shift=style==='spiral'?Math.sin(k*1.6)*21:Math.sin(k*1.1)*9;
      const edge=[];
      for(let j=0;j<=32;j++){
        const s=j/32*2-1;
        edge.push([shift+s*w,bottom-38*Math.abs(s)**1.85+7*(rand(k*41+j)-.5)]);
      }
      const g=ctx.createLinearGradient(-w,top,w,bottom);
      g.addColorStop(0,tint(c,-.44));g.addColorStop(.43,tint(c,.28));g.addColorStop(.68,c);g.addColorStop(1,tint(c,-.62));
      ctx.beginPath();ctx.moveTo(shift*.35,top);
      ctx.bezierCurveTo(shift-10,top+42,shift-w*.53,bottom-75,edge[0][0],edge[0][1]);
      edge.forEach(([x,y])=>ctx.lineTo(x,y));
      ctx.bezierCurveTo(shift+w*.51,bottom-69,shift+20,top+46,shift*.35,top);
      ctx.fillStyle=g;ctx.fill();
      ctx.save();ctx.clip();
      for(let j=0;j<90;j++){
        const h=rand(j*5+k*79), spread=rand(j*17+k*71)*2-1;
        const x=shift+spread*w*(.12+h*.90), y=top+20+h*(bottom-top-13);
        const dir=spread<0?-1:1, len=5+rand(j+k*28)*20;
        line(ctx,[[x,y],[x+len*dir,y+len*.48],[x+len*1.4*dir,y+len*.89]],tint(c,j%4===0?.37:-.33),j%3===0?2:1);
      }
      if(style==='snow'){
        for(let j=0;j<15;j++){
          const f=rand(k*88+j*8), x=shift+(f-.5)*w*1.72;
          const y=bottom-17-47*Math.abs(f-.5)+rand(k*4+j)*13;
          ellipse(ctx,x,y,7+rand(j+k)*18,3+rand(k+j*3)*4,'#e3f7f5ba');
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function ornament(ctx,shape,c){
    const cream='#fff0c8', gold='#e8b769', dark='#50352f';
    if(['ball','stripe','dot','globe'].includes(shape)){
      pear(ctx,0,3,22,22,c);goldCap(ctx,-19);
      ctx.save();ctx.beginPath();ctx.arc(0,3,21.8,0,twopi);ctx.clip();
      if(shape==='stripe')for(let j=-13;j<22;j+=10)line(ctx,[[-21,j-4],[-5,j],[10,j+1],[21,j-4]],cream,3);
      if(shape==='dot')for(let j=0;j<14;j++)ellipse(ctx,rand(j*7)*42-21,rand(j*3)*42-16,2.1,2.1,cream);
      if(shape==='globe'){
        poly(ctx,[[-16,-12],[-4,-14],[4,-6],[0,0],[-10,1],[-5,12],[-12,19],[-20,4]],'#a4c67f');
        poly(ctx,[[9,-5],[21,-7],[20,12],[12,17],[11,8],[6,2]],'#b0d095');
      }
      ctx.restore();ellipse(ctx,-8,-6,5,3,'#ffffff82');return;
    }
    if(shape==='drop'||shape==='gem'||shape==='spire'){
      const h=shape==='spire'?32:24;
      poly(ctx,[[0,-h],[18,1],[9,17],[0,24],[-11,16],[-18,1]],c);
      poly(ctx,[[0,-h],[9,1],[0,24],[-9,1]],tint(c,.50));
      if(shape!=='spire')goldCap(ctx,-h);return;
    }
    if(shape==='star'||shape==='cookie'||shape==='comet'){
      if(shape==='comet'){line(ctx,[[-31,18],[-18,13],[-4,3]],tint(c,.55),7);line(ctx,[[-31,28],[-18,20],[-8,10]],c,3);}
      star(ctx,0,0,25,c);
      if(shape==='cookie')for(let i=0;i<9;i++)ellipse(ctx,rand(i)*19-9,rand(i*4)*18-9,1.8,1.8,cream);
      return;
    }
    if(shape==='snowflake'){
      for(let i=0;i<6;i++){ctx.save();ctx.rotate(i*twopi/6);line(ctx,[[0,0],[0,-24]],c,3.8);line(ctx,[[-6,-15],[0,-9],[6,-15]],cream,2.4);ctx.restore()}
      return;
    }
    if(shape==='moon'){
      ctx.beginPath();ctx.arc(0,0,24,1.18,5.08);ctx.bezierCurveTo(-3,-14,2,14,9,22);ctx.fillStyle=c;ctx.fill();star(ctx,9,-2,7,cream);return;
    }
    if(shape==='pine'){
      for(let j=0;j<5;j++)for(let i=-1;i<=1;i++)pear(ctx,i*(6+j*2),-17+j*8,6+j*1.5,8,c);
      goldCap(ctx,-21);return;
    }
    if(shape==='heart'){
      ctx.beginPath();ctx.moveTo(0,24);ctx.bezierCurveTo(-47,-8,-17,-33,0,-12);ctx.bezierCurveTo(17,-33,47,-8,0,24);
      ctx.fillStyle=c;ctx.fill();ellipse(ctx,-12,-9,6,3,tint(c,.63));return;
    }
    if(shape==='bow'){
      poly(ctx,[[-4,1],[-24,26],[-17,7],[-31,-14],[-22,-21],[0,-8],[22,-21],[31,-14],[17,7],[24,26],[4,1]],c);
      poly(ctx,[[-2,-3],[-24,-14],[-18,-2],[0,3],[18,-2],[24,-14],[2,-3]],tint(c,-.32));
      pear(ctx,0,-2,7,8,c);return;
    }
    if(shape==='bell'||shape==='lantern'){
      if(shape==='bell'){
        poly(ctx,[[-23,13],[-15,4],[-13,-14],[0,-22],[13,-14],[15,4],[23,13]],c);
        pear(ctx,0,13,23,6,c);pear(ctx,0,17,5,7,'#91612d');goldCap(ctx,-21);
      }else{
        roundBox(ctx,-15,-19,30,38,5,c);fleck(ctx,0,0,27,'#f8bc73');
        roundBox(ctx,-10,-14,20,28,4,'#ffdb98');line(ctx,[[0,-15],[0,15]],c,2);goldCap(ctx,-20);
      }
      return;
    }
    if(shape==='candy'||shape==='stocking'){
      if(shape==='candy'){
        ctx.beginPath();ctx.moveTo(-9,22);ctx.lineTo(-9,-12);ctx.arc(1,-12,10,Math.PI,0);ctx.lineTo(11,-7);ctx.lineWidth=8;ctx.lineCap='round';ctx.strokeStyle=cream;ctx.stroke();
        for(let i=-9;i<23;i+=8)line(ctx,[[-13,i],[-5,i+4]],c,3.5);
        line(ctx,[[0,-23],[5,-16]],c,3.5);line(ctx,[[8,-15],[14,-12]],c,3.5);
      }else{
        poly(ctx,[[-12,-22],[11,-22],[10,7],[25,10],[25,19],[15,25],[-7,21],[-13,11]],c);
        roundBox(ctx,-16,-23,30,10,4,cream);ellipse(ctx,21,16,6,6,tint(c,.28));
      }
      return;
    }
    if(shape==='house'){
      roundBox(ctx,-20,-2,40,25,3,c);poly(ctx,[[-25,0],[0,-24],[25,0]],tint(c,-.25));
      line(ctx,[[-26,0],[0,-24],[26,0]],cream,4);roundBox(ctx,-5,7,10,15,2,dark);
      for(const x of [-14,13])roundBox(ctx,x-4,4,8,7,2,'#ffd77f');return;
    }
    if(shape==='ginger'||shape==='angel'||shape==='nut'){
      if(shape==='angel'){
        pear(ctx,-17,0,13,11,cream);pear(ctx,17,0,13,11,cream);
        poly(ctx,[[-7,-6],[7,-6],[18,23],[-18,23]],c);pear(ctx,0,-11,9,10,'#edc29d');goldCap(ctx,-23);
      }else{
        line(ctx,[[-18,0],[0,4],[18,0]],c,10);
        line(ctx,[[-8,22],[0,10],[8,22]],c,10);
        roundBox(ctx,-10,-7,20,24,5,c);pear(ctx,0,-14,11,11,shape==='nut'?'#edb68d':c);
        if(shape==='nut'){roundBox(ctx,-12,-25,24,10,3,'#434250');ellipse(ctx,0,-21,3,3,gold)}
        for(const y of [2,8,13])ellipse(ctx,0,y,2,2,cream);
      }
      ellipse(ctx,-4,-15,1.5,1.5,dark);ellipse(ctx,4,-15,1.5,1.5,dark);return;
    }
    if(shape==='bird'){
      poly(ctx,[[-12,-2],[-29,-16],[-26,1],[-16,9]],tint(c,-.34));pear(ctx,-2,6,18,14,c);pear(ctx,11,-8,12,11,c);
      poly(ctx,[[18,-9],[29,-6],[18,-3]],gold);ellipse(ctx,13,-12,2,2,dark);pear(ctx,-8,5,11,7,tint(c,-.20));return;
    }
    if(shape==='flower'||shape==='holly'||shape==='wreath'){
      const rings=shape==='wreath'?28:shape==='holly'?6:8;
      for(let i=0;i<rings;i++){ctx.save();ctx.rotate(i*twopi/rings);pear(ctx,0,-(shape==='wreath'?19:9),shape==='wreath'?4.8:5.7,shape==='wreath'?7:15,i%3===0?tint(c,.16):c);ctx.restore()}
      if(shape==='wreath'){ctx.save();ctx.translate(0,-18);ctx.scale(.42,.42);ornament(ctx,'bow','#c7444d');ctx.restore();}
      else for(let j=-1;j<2;j++)pear(ctx,j*5,1,4,4,shape==='holly'?'#c73e52':gold);
      return;
    }
    if(shape==='snowman'){
      pear(ctx,0,10,17,15,c);pear(ctx,0,-11,12,11,c);
      line(ctx,[[-10,-2],[10,-1],[12,7]],'#d8445a',4);roundBox(ctx,-10,-25,20,6,2,dark);
      poly(ctx,[[0,-10],[11,-7],[0,-6]],'#f38c51');ellipse(ctx,-5,-12,1.6,1.6,dark);ellipse(ctx,4,-13,1.6,1.6,dark);return;
    }
    if(shape==='deer'||shape==='bear'){
      for(const side of [-1,1]){
        pear(ctx,side*15,-16,7,7,c);
        if(shape==='deer')line(ctx,[[side*9,-11],[side*19,-24],[side*16,-30],[side*21,-20],[side*25,-24]],'#644634',2.4);
      }
      pear(ctx,0,4,19,18,c);pear(ctx,0,12,11,8,tint(c,.48));ellipse(ctx,0,9,5,3,shape==='deer'?'#d64957':dark);
      for(const side of [-1,1])ellipse(ctx,side*7,-1,2.5,2.5,dark);return;
    }
    if(shape==='santa'||shape==='santaToy'){
      if(shape==='santaToy'){pear(ctx,0,11,17,17,c);line(ctx,[[-15,15],[15,15]],dark,4);ellipse(ctx,0,15,4,3,gold);ellipse(ctx,0,-5,10,8,'#edb799');ellipse(ctx,0,-2,12,4,cream)}
      const dy=shape==='santaToy'?-12:0;
      poly(ctx,[[-22,10+dy],[-13,-17+dy],[7,-24+dy],[24,-8+dy],[18,-6+dy],[5,-12+dy],[16,9+dy]],c);
      roundBox(ctx,-23,5+dy,41,9,4,cream);pear(ctx,23,-7+dy,5,5,'#fff2e4');return;
    }
    if(shape==='sweet'){
      poly(ctx,[[-15,-8],[-29,-13],[-26,10],[-15,6],[15,6],[27,11],[29,-12],[15,-8]],c);
      pear(ctx,0,0,17,13,c);line(ctx,[[-7,-11],[-1,0],[7,10]],cream,3);return;
    }
    if(shape==='drum'||shape==='hatbox'){
      roundBox(ctx,-22,-9,44,28,4,c);pear(ctx,0,-9,22,7,tint(c,.40));line(ctx,[[-20,17],[20,17]],gold,3);
      if(shape==='drum')line(ctx,[[-18,-7],[-12,15],[-5,-6],[3,15],[11,-6],[18,15]],gold,1.8);
      else{line(ctx,[[0,-15],[0,18]],cream,5);star(ctx,0,-13,8,gold)}return;
    }
    if(['gift','rectgift','toybox','giftstar'].includes(shape)){
      const w=shape==='rectgift'?30:22,h=shape==='rectgift'?13:18;
      const light=tint(c,.23), shade=tint(c,-.29);
      poly(ctx,[[-w,-h],[-w+10,-h-10],[w+7,-h-10],[w,-h]],light);poly(ctx,[[-w,-h],[w,-h],[w,h],[-w,h]],c);
      poly(ctx,[[w,-h],[w+7,-h-10],[w+7,h-8],[w,h]],shade);
      line(ctx,[[0,-h-10],[0,h]],cream,5);line(ctx,[[-w,0],[w,0],[w+7,-8]],cream,4);
      ctx.save();ctx.translate(0,-h-10);ctx.scale(.43,.39);ornament(ctx,'bow','#e9b457');ctx.restore();
      if(shape==='giftstar')for(const x of [-13,12])star(ctx,x,8,5,cream);
      if(shape==='toybox'){ellipse(ctx,-15,-h-9,5,4,'#80a99b');ellipse(ctx,13,-h-9,6,4,'#efc173')}
      return;
    }
    if(shape==='sack'){
      pear(ctx,0,7,21,20,c);poly(ctx,[[-11,-16],[-16,-28],[14,-25],[9,-14]],tint(c,.25));
      line(ctx,[[-10,-15],[10,-15],[17,-20]],gold,3);star(ctx,0,7,9,cream);return;
    }
    if(shape==='train'||shape==='sled'||shape==='horse'){
      if(shape==='train'){
        roundBox(ctx,-24,0,49,13,3,c);roundBox(ctx,-22,-16,17,18,3,c);pear(ctx,7,-4,18,9,c);roundBox(ctx,16,-18,6,12,2,'#543936');roundBox(ctx,-20,-13,10,7,2,cream);
        for(const x of [-16,2,17])pear(ctx,x,14,6,6,'#594e4f');
      }else{
        line(ctx,[[-26,15],[-14,20],[13,20],[25,12]],gold,3);line(ctx,[[-16,15],[-15,3],[15,3],[17,16]],c,5);
        if(shape==='horse'){pear(ctx,-2,-2,16,7,c);pear(ctx,14,-13,8,9,c);line(ctx,[[9,-4],[14,-14]],c,5);ellipse(ctx,17,-16,1.5,1.5,dark)}
      }return;
    }
    if(shape==='snowball'||shape==='rug'||shape==='drift'){
      if(shape==='snowball'){pear(ctx,0,-7,21,19,c);ctx.save();ctx.translate(0,-4);ctx.scale(.43,.43);ornament(ctx,'snowman','#fff4e8');ctx.restore();pear(ctx,0,14,23,7,'#886659');}
      if(shape==='rug'){pear(ctx,0,7,31,11,c);ellipse(ctx,0,7,22,6,tint(c,.23));star(ctx,0,7,6,cream)}
      if(shape==='drift'){pear(ctx,0,10,33,10,c);pear(ctx,-10,5,16,9,c);pear(ctx,10,6,15,8,c);}
      return;
    }
    if(shape==='panettone'||shape==='pandoro'){
      if(shape==='panettone'){
        roundBox(ctx,-19,0,38,21,5,'#be885c');pear(ctx,0,-1,22,17,c);
        for(let i=0;i<8;i++)ellipse(ctx,rand(i)*23-12,rand(i+8)*11-7,1.9,1.6,'#7f4a36');
        line(ctx,[[-18,9],[18,9]],cream,4);
      }else{
        poly(ctx,[[-22,19],[-14,-9],[-8,-19],[9,-19],[15,-7],[22,19]],c);
        poly(ctx,[[-12,19],[-6,-14],[4,-17],[1,19]],tint(c,.28));
        star(ctx,0,-14,10,'#f6deb3',8);
      }
      return;
    }
    if(shape==='stable'){
      roundBox(ctx,-21,-4,42,29,3,c);roundBox(ctx,-12,1,25,24,3,tint(c,-.55));
      line(ctx,[[-27,0],[0,-25],[27,0]],tint(c,.34),7);star(ctx,5,-11,6,gold);return;
    }
    if(shape==='cradle'){
      poly(ctx,[[-22,-1],[22,-1],[13,17],[-13,17]],c);
      line(ctx,[[-12,13],[11,24]],dark,3);line(ctx,[[12,13],[-11,24]],dark,3);
      pear(ctx,0,-3,13,7,cream);pear(ctx,-10,-6,5,5,'#dcae96');return;
    }
    if(shape==='shepherd'||shape==='king'||shape==='elf'||shape==='befana'){
      const befana=shape==='befana',king=shape==='king';
      poly(ctx,[[-8,-8],[8,-8],[19,24],[-17,24]],c);pear(ctx,0,-10,10,10,'#e1ae83');
      if(king)poly(ctx,[[-12,-17],[-14,-27],[-7,-23],[0,-30],[6,-23],[14,-28],[12,-17]],gold);
      else if(befana||shape==='elf')poly(ctx,[[-14,-17],[-2,-31],[11,-19],[19,-17]],befana?tint(c,-.36):c);
      else roundBox(ctx,-12,-23,23,9,3,'#c7a582');
      if(befana){
        line(ctx,[[-21,-4],[17,22]],'#ab7854',3);
        poly(ctx,[[9,20],[23,19],[27,26],[18,29]],gold);
      }else if(king)pear(ctx,10,12,6,6,gold);
      else if(shape==='shepherd')line(ctx,[[15,24],[18,-12],[14,-16],[11,-13]],'#9c6c47',3.3);
      else ellipse(ctx,0,5,3,3,gold);
      return;
    }
    if(shape==='penguin'){
      pear(ctx,0,5,16,22,c);pear(ctx,0,8,11,15,cream);
      pear(ctx,-12,22,7,3,gold);pear(ctx,12,22,7,3,gold);
      for(const x of [-5,5])ellipse(ctx,x,-7,2,2,dark);
      poly(ctx,[[-5,-2],[6,-2],[1,4]],'#ed9c52');line(ctx,[[-14,1],[13,3],[14,9]],'#c94355',4);return;
    }
    if(shape==='sheep'||shape==='donkey'){
      for(const x of [-14,-3,8,16])line(ctx,[[x,9],[x-3,21]],dark,2.4);
      if(shape==='sheep'){
        for(let i=0;i<7;i++)pear(ctx,-16+i*4,(i%2)*4,8,9,c);
        pear(ctx,15,-3,8,8,'#756268');
      }else{
        pear(ctx,-6,4,19,10,c);pear(ctx,14,-7,10,9,c);
        for(const x of [10,16])pear(ctx,x,-17,3,9,c);
      }
      ellipse(ctx,18,-6,1.6,1.6,cream);return;
    }
    if(shape==='skis'){
      for(const side of [-1,1]){
        ctx.save();ctx.rotate(side*.36);
        roundBox(ctx,-4,-27,8,55,4,c);roundBox(ctx,-4,1,8,7,3,dark);
        line(ctx,[[-2,-22],[-2,-6]],cream,1.5);ctx.restore();
      }
      return;
    }
    if(shape==='candle'){
      roundBox(ctx,-6,-5,12,28,4,c);ellipse(ctx,0,24,15,4,gold);
      fleck(ctx,0,-13,21,'#ffac53');pear(ctx,0,-13,4,8,'#ffc45c');return;
    }
    pear(ctx,0,0,19,19,c);
  }
  const shortColors=['#ffcf76','#ffa2a7','#b8ec9e','#90dbff','#e1b4f4'];
  const stretched=['string','rainbow','fairy','pearls','ribbon','tinsel','chain','parade'];
  function radius(shape){return stretched.includes(shape)?77:shape==='rug'||shape==='drift'?37:30;}
  function piece(ctx,item,option,time=0,twinkle=false){
    ctx.save();ctx.translate(item.x,item.y);ctx.rotate(item.angle*Math.PI/180);ctx.scale(item.size,item.size);
    const {shape}=option,c=item.color;
    const pulse=twinkle?.78+.22*Math.sin(time*(2.5+(item.id%3)*.4)+item.id):1;
    if(shape==='light'){
      fleck(ctx,0,0,24*pulse,c);pear(ctx,0,0,6*pulse,9*pulse,c);
    }else if(stretched.includes(shape)){
      const path=Array.from({length:23},(_,i)=>[-67+6.1*i,13-25*((i-11)/11)**2]);
      line(ctx,path,shape==='ribbon'?tint(c,-.36):'#344c45',shape==='ribbon'?13:3);
      if(shape==='ribbon')line(ctx,path,tint(c,.26),5);
      else path.forEach(([x,y],i)=>{
        const local=shape==='rainbow'&&item.color===option.color?shortColors[i%shortColors.length]:tint(c,i%3===0?.45:0);
        if(['string','rainbow','fairy'].includes(shape)){
          if(i%2!==0)return;
          const p=twinkle?.74+.26*Math.sin(time*3+i*.93+item.id):pulse;
          fleck(ctx,x,y+3,14*p,local);
          if(shape==='fairy')star(ctx,x,y+3,4.2*p,local);
          else pear(ctx,x,y+2,3.4,5*p,local);
        }else if(shape==='parade'&&i%5===0){
          ctx.save();ctx.translate(x,y+3);ctx.scale(.29,.29);ornament(ctx,'ginger',c);ctx.restore();
        }else if(shape==='pearls'||shape==='chain')pear(ctx,x,y,shape==='chain'?5.2:3.7,shape==='chain'?2.8:3.7,local);
        else if(shape==='tinsel')line(ctx,[[x-4,y-8],[x,y+5],[x+4,y-1]],local,2.3);
      });
    }else ornament(ctx,shape,c);
    ctx.restore();
  }
  return {trees,backgrounds,catalogue,tree,piece,radius,ellipse,line};
})();
