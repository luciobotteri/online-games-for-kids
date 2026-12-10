const mazeArt=(()=>{
  const tile=40, tau=2*Math.PI;
  const centers=(r,p)=>[p%r.width*tile+tile/2,Math.floor(p/r.width)*tile+tile/2];
  function noise(n){const k=Math.sin(n*14.27+7.13)*4419.488;return k-Math.floor(k);}
  function rect(c,x,y,w,h,r,fill){
    c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=fill;c.fill();
  }
  function oval(c,x,y,rx,ry,fill){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=fill;c.fill();
  }
  function polygon(c,points,fill){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();
  }
  function stroke(c,points,color,width){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.stroke();
  }
  function linear(c,x,y,tx,ty,colors){
    const g=c.createLinearGradient(x,y,tx,ty);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  const styles={
    city:['#254945','#c3bd9e','#374453','#97a4ad','#f7d498'],
    woods:['#143b35','#8e8d59','#bd9869','#dec28a','#fff2c2'],
    space:['#18182a','#625f91','#303958','#73a3ba','#b2f3e5'],
    sea:['#154652','#56a1aa','#397a8a','#a7d6c7','#dbf3d9']
  };
  function crown(c,x,y,r,kind){
    const colors=kind===0?['#c4ce8d','#77a371','#386a57']:['#9ace9a','#548b69','#305b50'];
    const g=c.createRadialGradient(x-r*.37,y-r*.59,1,x,y,r*1.1);
    colors.forEach((v,i)=>g.addColorStop(i*.5,v));
    oval(c,x+3,y+4,r+1,r-1,'#163e3970');
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      oval(c,x+Math.cos(a)*r*.47,y+Math.sin(a)*r*.46,r*.58,r*.58,g);
    }
    oval(c,x,y,r*.76,r*.76,g);
    for(let i=0;i<6;i++)oval(c,x-r*.42+noise(i*8)*r*.71,y-r*.62+noise(i*5)*r*.85,1.3,1,'#dbe6a661');
  }
  function roof(c,x,y,k){
    const palettes=[['#c78768','#ab6356','#7f504b'],['#e3bf89','#ba8c64','#8e695b'],['#9cb6ad','#73938f','#546e6e']];
    const [light,mid,dark]=palettes[k];
    rect(c,x-13,y-12,31,29,4,'#193d3b88');
    rect(c,x-15,y-13,30,27,3,'#e1c89b');
    polygon(c,[[x-15,y-13],[x+15,y-13],[x+12,y],[x-11,y]],light);
    polygon(c,[[x-11,y],[x+12,y],[x+15,y+12],[x-15,y+12]],mid);
    stroke(c,[[x-12,y],[x+12,y]],dark,1.2);
    for(const dy of [-8,-4,4,8])stroke(c,[[x-13,y+dy],[x+13,y+dy]],dy<0?'#fff3d969':'#4c343d48',.65);
    rect(c,x+5,y-10,5,7,1,dark);rect(c,x+4,y-11,6,3,.9,light);
    rect(c,x-4,y+12,8,4,1,'#f1dfb8');
  }
  function scenery(c,x,y,world,p){
    const n=noise(p);
    for(let i=0;i<18;i++){
      const bx=x-19+38*noise(p*97+i*9),by=y-19+38*noise(p*43+i*3);
      oval(c,bx,by,.55+noise(p+i)*1.12,.54,'#ffffff25');
    }
    switch(world.pattern){
      case 'city':
        if(n>.49)roof(c,x,y,(Math.floor(n*100+p))%3);
        else if(n>.13)crown(c,x-2,y-2,9+n*5,n>.32?0:1);
        else{
          rect(c,x-13,y-11,26,22,6,'#a4b082');
          stroke(c,[[x-9,y+6],[x+9,y-7]],'#d5c9a0',2.4);
          oval(c,x-6,y-2,2.4,2.4,'#e2af8a');oval(c,x+5,y+5,2,2,'#dab0a6');
        }
        break;
      case 'woods':
        crown(c,x-5,y-4,9+n*5,n>.48?0:1);
        if(n>.26)crown(c,x+8,y+7,7,0);
        if(n>.60)for(let k=0;k<4;k++)oval(c,x+4+k*2.7,y+13+noise(p+k)*4,1.5,1.25,k%2?'#ffaa9b':'#f9d68b');
        break;
      case 'space':
        for(let i=0;i<4;i++){
          const sx=x-15+30*noise(p*17+i*5),sy=y-14+28*noise(p*23+i*7);
          oval(c,sx,sy,.55+noise(p+i*6),.65,'#d7e5ff');
        }
        if(n>.88){
          const g=linear(c,x-9,y-8,x+13,y+8,['#e7b5cf','#c087bf','#75639d']);
          oval(c,x,y,8,7,g);stroke(c,[[x-12,y+5],[x-4,y+5],[x+12,y-5]],'#d9bce3ba',1.25);
        }
        break;
      case 'sea':
        if(n>.33){
          const reef=n>.68?'#e69b94':'#90c7a6';
          for(let k=0;k<4;k++){
            const dx=(k-1.6)*6,dy=-3-noise(p+k*7)*10;
            stroke(c,[[x+2,y+12],[x+dx*.6,y+4],[x+dx,y+dy]],reef,2.45);
            oval(c,x+dx,y+dy,1.9,1.9,'#ffecb4a1');
          }
        }
        for(let k=0;k<3;k++){
          c.beginPath();c.arc(x-13+k*4,y-9-k*3,1.6+k*.24,0,tau);
          c.lineWidth=.8;c.strokeStyle='#c1ecdb88';c.stroke();
        }
        break;
    }
  }
  function map(c,r){
    const w=r.world,width=r.width*tile,height=r.height*tile;
    const [shadow,verge,path,edge,mark]=styles[w.pattern];
    const g=linear(c,0,0,width,height,[w.high,w.low]);
    c.fillStyle=g;c.fillRect(0,0,width,height);
    for(let i=0;i<(width*height)/49;i++){
      const x=noise(i*13.9)*width,y=noise(i*15.1)*height;
      c.fillStyle=i%2?'#ffffff12':'#132d3517';c.fillRect(x,y,.5+noise(i)*1.9,.65);
    }
    // Path segments meet in rounded junctions, with a continuous curb around them.
    const roads=[],courts=[];
    for(let p=0;p<r.pass.length;p++)if(r.pass[p]){
      const [x,y]=centers(r,p);
      if(r.pass[p+1])roads.push([[x,y],[x+tile,y]]);
      if(r.pass[p+r.width])roads.push([[x,y],[x,y+tile]]);
      if(r.pass[p+1]&&r.pass[p+r.width]&&r.pass[p+r.width+1])courts.push([x,y]);
    }
    for(const [color,wide,offset] of [[shadow,38,3],[verge,38,0],[edge,31,0],[path,28.5,0]]){
      c.beginPath();
      for(const [[x,y],[nx,ny]] of roads){c.moveTo(x,y+offset);c.lineTo(nx,ny+offset);}
      c.lineCap='round';c.lineJoin='round';c.lineWidth=wide;c.strokeStyle=color;c.stroke();
    }
    c.fillStyle=path;
    for(const [x,y] of courts)c.fillRect(x,y,tile,tile);
    for(let p=0;p<r.pass.length;p++){
      const [x,y]=centers(r,p);
      if(!r.pass[p]){scenery(c,x,y,w,p);continue;}
      const up=r.pass[p-r.width],down=r.pass[p+r.width],left=r.pass[p-1],right=r.pass[p+1];
      if(w.pattern==='city'){
        if(up&&down&&!left&&!right)stroke(c,[[x,y-8],[x,y+8]],mark,1.3);
        else if(left&&right&&!up&&!down)stroke(c,[[x-8,y],[x+8,y]],mark,1.3);
        if(up+down+left+right>=3){
          if(right)for(let i=-1;i<=1;i++)stroke(c,[[x+12,y+i*5],[x+16,y+i*5]],'#dce0d790',1.4);
          else if(down)for(let i=-1;i<=1;i++)stroke(c,[[x+i*5,y+12],[x+i*5,y+16]],'#dce0d790',1.4);
        }
      }else if(w.pattern==='space'){
        if(up&&down)for(const s of [-1,1])oval(c,x+s*10,y,1.2,1.2,mark);
        if(left&&right)for(const s of [-1,1])oval(c,x,y+s*10,1.2,1.2,mark);
      }else{
        for(let i=0;i<5;i++){
          const xx=x-8+16*noise(p+i*19),yy=y-8+16*noise(p*7+i*19);
          oval(c,xx,yy,.8+noise(p+i)*1.3,.65,w.pattern==='sea'?'#9ad0bd79':'#fce4b68a');
        }
      }
    }
  }
  function tyres(c,around=9,long=9){
    for(const x of [-around,around])for(const y of [-long,long]){
      rect(c,x-2.8,y-4,5.6,8,1.8,'#202b34');
      rect(c,x-1.4,y-2.9,2.8,5.8,1,'#697079');
    }
  }
  function car(c,index,foe){
    const paints=[['#ffb1a2','#df443d','#8f2839'],['#ffd590','#f1ad49','#a85430'],['#d2e69b','#6d9a51','#3f6648']];
    const colors=foe?['#ffc0a5','#cb5f51','#712f3e']:paints[index];
    const paint=linear(c,-11,0,11,0,colors);
    if(foe){
      tyres(c,9,10);rect(c,-9,-16,18,32,3,paint);
      rect(c,-7,0,14,13,1.8,'#914835');rect(c,-6,1,12,10,1.5,'#ff9b6b');
      for(const y of [2.4,6,9.5])stroke(c,[[-5,y],[5,y]],'#a95950',.8);
      rect(c,-7.2,-11,14.4,5.5,1.6,'#2e4657');stroke(c,[[-5,-9.6],[5,-9.6]],'#96c3c4',.9);
      rect(c,-4,-1,8,2.2,1,'#ffe0ab');oval(c,-2.5,-1,1.8,1.8,'#ff704d');oval(c,2.5,-1,1.8,1.8,'#ffc554');
    }else if(index===1){
      tyres(c,10,10);
      polygon(c,[[-11,14],[-9,-6],[-5,-15],[5,-15],[9,-6],[11,14]],paint);
      rect(c,-11,-13,22,3.8,1.2,'#4e3240');rect(c,-12,12,24,3.8,1.2,paint);
      rect(c,-2,-12,4,22,1,'#fff0c2');oval(c,0,-1,3.6,5.8,'#35596a');oval(c,-1,-2,1.3,2.2,'#a4cfca');
    }else if(index===2){
      tyres(c,9,9);rect(c,-7,-15,14,30,4,paint);
      rect(c,-8,2,16,11,1.3,'#deae67');rect(c,-6,3,12,8,1.4,'#395e64');
      stroke(c,[[-4,-2],[4,-2]],'#426446',1.5);rect(c,-6,-12,12,4,1.5,'#a7c273');
    }else{
      tyres(c);
      rect(c,-9.3,-16,18.6,32,6.2,paint);
      rect(c,-7.6,-7.5,15.2,15,4,'#344e5f');
      polygon(c,[[-7,-6],[7,-6],[5,-2],[-5,-2]],'#9ac4c3');
      rect(c,-5.7,-1.7,11.4,8,2,paint);
      stroke(c,[[-4,8.5],[4,8.5]],'#6c3e4a',2);
      stroke(c,[[-6,-11],[-3,-13]],'#fff0d6aa',1);
    }
    for(const s of [-1,1]){
      rect(c,s*5.2-1.65,-14.5,3.3,2.15,1,'#fff0b8');
      oval(c,s*6.2,13.3,1.45,1.1,foe?'#ffcd72':'#682b42');
    }
  }
  function animal(c,index,foe){
    const fur=foe?['#debb94','#8e604d','#593f40']:
      [['#ffd595','#eb9055','#9a5245'],['#fff2dc','#d5d6cd','#9ca8a7'],['#fff9e8','#e3ded2','#ada59e']][index];
    const coat=linear(c,-11,-9,12,11,fur);
    const long=index===1&&!foe;
    if(index===0&&!foe){oval(c,-4,13,8,5.4,coat);oval(c,-8,14,3.7,3.4,'#fff2d6');}
    else oval(c,0,13,4,3.2,foe?'#987057':'#e9dfcf');
    for(const s of [-1,1])oval(c,s*7,8,3.8,5,foe||index===2?'#403943':coat);
    oval(c,0,3,9.8,10.3,coat);
    for(const s of [-1,1]){
      if(index===0&&!foe){
        polygon(c,[[s*3,-8],[s*7,-17],[s*10,-8]],coat);
        polygon(c,[[s*4,-9],[s*7,-14],[s*8,-9]],'#ad655b');
      }else{
        oval(c,s*7,long?-14:-10,long?3.5:5.3,long?7:4.7,foe||index===2?'#443942':coat);
        if(long)oval(c,s*7,-14,1.65,4.6,'#e9aeb3');
      }
    }
    oval(c,0,-5,9.9,7.8,coat);
    if(index===0&&!foe)oval(c,0,-9,6.3,4.7,'#fff0d0');
    for(const s of [-1,1]){
      if(index===2&&!foe)oval(c,s*4.4,-7.4,3.1,2.4,'#4c4650');
      oval(c,s*4,-7.9,1.25,1.15,index===2&&!foe?'#fff6dd':'#342e39');
    }
    oval(c,0,-12.1,1.9,1.4,'#50383d');
  }
  function ship(c,index,foe){
    const glass=linear(c,-6,-9,7,1,['#baf2ec','#6cb6c5','#34517a']);
    if(foe||(index===1)){
      const rim=linear(c,-16,-7,13,9,foe?['#ecadcc','#a9619c','#653960']:['#bde3ce','#77b0b1','#44617d']);
      oval(c,0,3,13.7,10,rim);
      oval(c,0,-2.5,8,9,glass);
      polygon(c,[[-3,-10],[0,-17],[3,-10]],foe?'#ff9569':'#ffe19d');
      for(const x of [-8,0,8])oval(c,x,8,1.45,1.3,foe?'#ffba77':'#e2f6bd');
    }else if(index===2){
      for(const s of [-1,1])roundedBoot(c,s*5,9);
      rect(c,-9,-1,18,12,3,'#d4d4bc');rect(c,-5,0,10,7,2,'#e9996d');
      oval(c,0,-5.5,10,9.7,'#fff0d0');oval(c,0,-8,7.7,6,glass);
    }else{
      polygon(c,[[-5,3],[-13,11],[-9,15],[-3,12],[3,12],[9,15],[13,11],[5,3]],'#e56e68');
      const body=linear(c,-9,-10,9,13,['#fff9df','#e7d6b3','#9db2b6']);
      c.beginPath();c.moveTo(0,-18);c.bezierCurveTo(10,-11,9,4,5,12);c.lineTo(-5,12);c.bezierCurveTo(-9,4,-10,-11,0,-18);c.fillStyle=body;c.fill();
      oval(c,0,-4,4.7,5.2,glass);
      polygon(c,[[-4,12],[4,12],[0,20]],'#ffc56b');
    }
  }
  function roundedBoot(c,x,y){rect(c,x-3.8,y-2,7.6,7,2,'#b1b8b2');}
  function sea(c,index,foe){
    if(foe||index===0){
      const g=linear(c,-8,-2,8,2,foe?['#d1d1cb','#8a9eab','#526d8e']:['#c7e9ef','#79b8ca','#517aab']);
      polygon(c,[[-3,9],[-8,16],[0,14],[8,16],[3,9]],g);
      for(const s of [-1,1])polygon(c,[[s*5,-1],[s*14,7],[s*5,8]],g);
      oval(c,0,-2,7.4,13,g);
      if(foe)polygon(c,[[-1,-5],[6,2],[-1,4]],'#537087');
      else oval(c,0,-11,4.1,5.5,'#93c4d2');
      for(const s of [-1,1])oval(c,s*4.2,-8,1,.95,'#304554');
    }else if(index===1){
      for(const s of [-1,1]){
        oval(c,s*8,-4,5.5,3.4,'#91ba89');oval(c,s*7,9,4.4,2.9,'#7ba586');
      }
      oval(c,0,-12,5.3,5,'#a0c68f');oval(c,0,1,9.7,11,'#517b66');
      polygon(c,[[0,-7],[6,-3],[6,4],[0,8],[-6,4],[-6,-3]],'#c4b476');oval(c,0,0,3,3,'#dfcb85');
    }else{
      for(let j=0;j<8;j++){
        const a=j*tau/8;
        stroke(c,[[Math.cos(a)*4,Math.sin(a)*4],[Math.cos(a)*13,Math.sin(a)*13],[Math.cos(a+.24)*14,Math.sin(a+.24)*14]],'#d68a9e',3.3);
      }
      oval(c,0,-3,9.5,10,'#ec9ead');oval(c,-3.3,-7,1.4,1.7,'#543f5d');oval(c,3.3,-7,1.4,1.7,'#543f5d');
      oval(c,0,-13,1.6,1.8,'#ffdab8');
    }
  }
  function actor(c,pattern,index,x,y,facing,foe){
    c.save();c.translate(x,y);c.rotate(facing);
    switch(pattern){
      case 'city':car(c,index,foe);break;
      case 'woods':animal(c,index,foe);break;
      case 'space':ship(c,index,foe);break;
      case 'sea':sea(c,index,foe);break;
    }
    c.restore();
  }
  function house(c,x,y,pattern='city',warmth=0){
    const accents={city:['#dd8058','#a7444d'],woods:['#dfaa64','#925046'],space:['#b8b2df','#5b5387'],sea:['#addac5','#397d88']};
    const [light,dark]=accents[pattern];
    c.save();c.translate(x,y);
    polygon(c,[[-13,-2],[13,-2],[13,13],[-12,13]],'#fbe5be');
    polygon(c,[[8,-2],[13,-2],[13,13],[8,13]],'#dab58e');
    rect(c,-5,2,7,11,1.4,dark);
    if(warmth>0)rect(c,-4,4,5,8,1,linear(c,-4,7,1,7,['#f6ae66','#fff1ac']));
    rect(c,4,3.8,5,5,1.2,warmth>0?'#ffe9a4':'#bfd8cb');
    stroke(c,[[6.5,4.2],[6.5,7.9]],'#aa7d63',.7);
    rect(c,6,-14,4.2,9,1.3,dark);
    polygon(c,[[-16,-3],[0,-17],[16,-3]],dark);
    polygon(c,[[-13,-4],[0,-16],[12,-4]],linear(c,-9,-14,8,-2,[light,dark]));
    polygon(c,[[-13,-4],[0,-16],[-1,-13],[-11,-4]],'#fff0d380');
    oval(c,0,-8,2.1,2.1,'#ffe4a0');
    c.restore();
  }
  function marker(c,x,y,start,pattern){
    if(!start){house(c,x,y,pattern);return;}
    stroke(c,[[x-5,y+5],[x,y-1],[x+5,y+5]],'#b8dcc4',2.45);
    stroke(c,[[x-5,y-2],[x,y-8],[x+5,y-2]],'#cdebd3',2.45);
  }
  const confettiColors=['#ffdb93','#f496a5','#c6f0cb','#9ce4f7','#cfb0fc','#ffae75','#fff3c8'];
  function star(c,x,y,r,color){
    const points=[];
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,s=i%2?r*.31:r;
      points.push([x+s*Math.cos(a),y+s*Math.sin(a)]);
    }
    polygon(c,points,color);
  }
  function celebrate(c,x,y,width,height,pattern,time,reduced){
    const sceneAge=reduced?1.1:time;
    const glow=Math.min(1,sceneAge*2.7);
    const radius=18+46*glow;
    const gradient=c.createRadialGradient(x,y,0,x,y,radius);
    gradient.addColorStop(0,'#ffe7a4c2');gradient.addColorStop(.51,'#ffd57b58');gradient.addColorStop(1,'#ffd57b00');
    oval(c,x,y,radius,radius,gradient);
    c.save();
    const jump=reduced?0:Math.sin(Math.min(1,time/.60)*Math.PI)*6;
    house(c,x,y-jump,pattern,glow);
    const burstTime=Math.min(1.35,sceneAge);
    for(let i=0;i<18;i++){
      const a=i*2.399,dist=(.45+noise(i)*.55)*Math.min(86,15+burstTime*72);
      const px=x+Math.cos(a)*dist,py=y+Math.sin(a)*dist+12*burstTime**2;
      if(px<4||px>width-4||py<4||py>height-4)continue;
      c.globalAlpha=Math.max(.16,1-burstTime*.58);
      star(c,px,py,(2.3+5*noise(i*3))*(1-.38*burstTime),confettiColors[i%7]);
    }
    for(let i=0;i<104;i++){
      const age=sceneAge-.16-(i%10)*.042;
      if(age<=0)continue;
      const column=i%2===0?.12:.88, side=i%2===0?1:-1;
      const px=width*column+side*(29+noise(i*7)*width*.59)*age+Math.sin(age*3+i)*8;
      const py=height*.64-(height*.72+noise(i*13)*height*.53)*age+height*.55*age*age+noise(i*23)*17;
      if(px<0||py<0||px>width||py>height)continue;
      c.globalAlpha=Math.min(1,age*8,Math.max(0,(2.5-age)*1.5));
      c.save();c.translate(px,py);c.rotate(i+age*(i%2===0?6:-5));
      const color=confettiColors[i%7];
      if(i%11===0)star(c,0,0,3.7,color);
      else rect(c,-2.5,-1.5,5+i%4,2.8,.7,color);
      c.restore();
    }
    c.restore();
  }
  return {map,actor,marker,celebrate,tile,centers};
})();
