(()=>{
  const worlds=[
    {name:'Città',choices:[['Macchinina','figure/2-00.png'],['Auto da corsa','figure/2-01.png'],['Trattore','figure/2-06.png']],
      panel:'#f9df97',low:'#355654',high:'#76a16d',pattern:'city'},
    {name:'Bosco',choices:[['Volpe','figure/1-00.png'],['Coniglio','figure/0-02.png'],['Panda','figure/1-02.png']],
      panel:'#d2e8ad',low:'#30615a',high:'#638e60',pattern:'woods'},
    {name:'Spazio',choices:[['Razzo','figure/3-00.png'],['Disco volante','figure/3-02.png'],['Astronauta','figure/3-03.png']],
      panel:'#dcd2f6',low:'#212747',high:'#47406a',pattern:'space'},
    {name:'Mare',choices:[['Delfino','figure/6-02.png'],['Tartaruga','figure/6-16.png'],['Polpo','figure/6-00.png']],
      panel:'#bce9e5',low:'#216773',high:'#4e8f91',pattern:'sea'}
  ];
  const levels=[
    {label:'Facile',width:13,height:9,foes:1,pace:720},
    {label:'Medio',width:17,height:11,foes:2,pace:560},
    {label:'Difficile',width:21,height:13,foes:4,pace:450}
  ];
  const byId=id=>document.getElementById(id);
  const canvas=byId('maze'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  const layer=document.createElement('canvas'),background=layer.getContext('2d');
  const tile=mazeArt.tile;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const celebrationLength=()=>reduced?.matches?320:2080;
  const position=mazeArt.centers;
  const arrows={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
  const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const pad=Array.from(byId('pad').children);
  const images=new Map(),held=new Map();
  let worldIndex=0,characterIndex=0,levelIndex=0,round=null,lastFrame=0,frame=0,request=null;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function image(path){
    if(!images.has(path)){
      const img=new Image();
      img.src=path;images.set(path,img);
    }
    return images.get(path);
  }
  function select(container,items,index,chosen){
    container.replaceChildren();
    items.forEach((value,i)=>{
      const [name,path,color]=value,button=document.createElement('button');
      button.type='button';button.setAttribute('aria-pressed',String(i===index));
      if(color){button.className='world';button.style.setProperty('--world',color);}
      if(path){
        const icon=document.createElement('img');icon.src=image(path).src;icon.alt='';button.append(icon);
      }
      button.append(document.createTextNode(name));
      button.onclick=()=>{
        chosen(i);
        Array.from(container.children).forEach((option,n)=>option.setAttribute('aria-pressed',String(n===i)));
      };
      container.append(button);
    });
  }
  function showPilots(){
    select(byId('pilots'),worlds[worldIndex].choices,characterIndex,i=>characterIndex=i);
  }
  select(byId('worlds'),worlds.map(w=>[w.name,w.choices[0][1],w.panel]),worldIndex,i=>{
    worldIndex=i;characterIndex=0;showPilots();
  });
  showPilots();
  select(byId('levels'),levels.map(l=>[l.label]),levelIndex,i=>levelIndex=i);

  const pick=list=>list[Math.floor(Math.random()*list.length)];
  function buildMaze(level){
    const {width,height}=level,total=width*height;
    const pass=new Uint8Array(total);
    const start=width+1;
    const stack=[start];pass[start]=1;
    const neighbors=(p,stride=1)=>{
      const x=p%width,y=Math.floor(p/width),out=[];
      for(const [dx,dy] of Object.values(directions)){
        const nx=x+stride*dx,ny=y+stride*dy;
        if(nx>0&&ny>0&&nx<width-1&&ny<height-1)out.push(ny*width+nx);
      }
      return out;
    };
    while(stack.length){
      const p=stack[stack.length-1],options=neighbors(p,2).filter(n=>!pass[n]);
      if(!options.length){stack.pop();continue;}
      const q=pick(options);
      pass[q]=pass[(p+q)/2]=1;stack.push(q);
    }
    // A few extra crossings let players go around a patrolling enemy.
    const extra=[];
    for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
      const p=y*width+x;
      if(!pass[p]&&((pass[p-1]&&pass[p+1])||(pass[p-width]&&pass[p+width])))extra.push(p);
    }
    for(let i=0;i<Math.floor(width/3)&&extra.length;i++)pass[extra.splice(Math.floor(Math.random()*extra.length),1)[0]]=1;
    const adjacent=p=>neighbors(p).filter(n=>pass[n]);
    const queue=[start],dist=new Int16Array(total).fill(-1),parent=new Int16Array(total);
    dist[start]=0;
    for(let i=0;i<queue.length;i++)for(const p of adjacent(queue[i]))if(dist[p]<0){
      dist[p]=dist[queue[i]]+1;parent[p]=queue[i];queue.push(p);
    }
    const goal=queue[queue.length-1];
    const enemies=[],reserved=new Set([start]);
    // Reserve one complete route so a patrol cannot block a narrow passage forever.
    for(let p=goal;p!==start;p=parent[p])reserved.add(p);
    for(let i=0;i<level.foes;i++){
      const candidates=queue.filter(p=>dist[p]>=8&&p!==goal&&!reserved.has(p)&&adjacent(p).length>=2);
      if(!candidates.length)break;
      const path=[pick(candidates)];reserved.add(path[0]);
      for(let j=0;j<4;j++){
        const next=adjacent(path[path.length-1]).filter(p=>dist[p]>4&&p!==goal&&!reserved.has(p));
        if(!next.length)break;
        const p=pick(next);path.push(p);reserved.add(p);
      }
      if(path.length>1)enemies.push(path);
    }
    return {pass,start,goal,width,height,enemies};
  }

  function resizeMap(r){
    const bounds=canvas.getBoundingClientRect();
    const logicalWidth=r.width*tile, logicalHeight=r.height*tile;
    const density=window.devicePixelRatio||1;
    r.pixelDensity=density;
    const pixelWidth=Math.max(1,Math.round((bounds.width||logicalWidth)*density));
    const pixelHeight=Math.max(1,Math.round(pixelWidth*logicalHeight/logicalWidth));
    if(r.mapReady&&canvas.width===pixelWidth&&canvas.height===pixelHeight)return;
    canvas.width=layer.width=pixelWidth;
    canvas.height=layer.height=pixelHeight;
    const sx=pixelWidth/logicalWidth,sy=pixelHeight/logicalHeight;
    background.setTransform(sx,0,0,sy,0,0);
    mazeArt.map(background,r);
    ctx.setTransform(sx,0,0,sy,0,0);
    r.mapReady=true;
  }
  function movingPosition(r,actor,now){
    const [x,y]=position(r,actor.cell);
    if(actor.from===actor.cell)return [x,y];
    const [px,py]=position(r,actor.from),k=clamp((now-actor.at)/actor.duration,0,1);
    const smooth=k*k*(3-2*k);
    return [px+(x-px)*smooth,py+(y-py)*smooth];
  }
  function render(r,now){
    ctx.drawImage(layer,0,0,r.width*tile,r.height*tile);
    mazeArt.marker(ctx,...position(r,r.start),true);
    if(r.celebration===null)mazeArt.marker(ctx,...position(r,r.goal),false,r.world.pattern);
    for(const enemy of r.enemies){
      mazeArt.actor(ctx,r.world.pattern,0,...movingPosition(r,enemy,now),enemy.facing,true);
    }
    if(r.celebration===null){
      ctx.globalAlpha=now<r.shield&&(Math.floor(now/140)%2===0)?.56:1;
      mazeArt.actor(ctx,r.world.pattern,r.characterIndex,...movingPosition(r,r.player,now),r.player.facing,false);
      ctx.globalAlpha=1;
    }else{
      const elapsed=Math.min(celebrationLength(),now-r.celebration)/1000;
      mazeArt.celebrate(ctx,...position(r,r.goal),r.width*tile,r.height*tile,r.world.pattern,elapsed,reduced?.matches);
    }
  }
  function aim(from,to,width){
    return Math.atan2(to%width-from%width,Math.floor(from/width)-Math.floor(to/width));
  }
  function initialFacing(r){
    return aim(r.start,[r.start+1,r.start+r.width,r.start-1,r.start-r.width].find(p=>r.pass[p]),r.width);
  }
  function redrawAtScreenSize(){
    if(!round||byId('gameplay').hidden)return;
    resizeMap(round);render(round,performance.now());
  }
  if(typeof ResizeObserver==='function')new ResizeObserver(redrawAtScreenSize).observe(canvas);
  window.addEventListener('resize',redrawAtScreenSize);
  function announce(message){byId('status').textContent=message;}
  function hearts(r){
    byId('hearts').textContent='♥'.repeat(r.lives)+'♡'.repeat(3-r.lives);
    byId('hearts').setAttribute('aria-label',r.lives+' vite su 3');
  }
  function resetInput(){
    held.clear();request=null;
    for(const button of pad)button.removeAttribute('data-active');
  }
  function finish(r,won){
    r.finished=true;r.won=won;resetInput();
    byId('resultTitle').textContent=won?'Sei a casa!':'Ci riprovi?';
    byId('resultText').textContent=won?'Missione compiuta.':'Hai ancora un labirinto da esplorare.';
    byId('playAgain').textContent=won?'Altro labirinto':'Riprova';
    byId('results').dataset.won=String(won);
    byId('results').hidden=false;
    announce(won?'Sei a casa!':'Hai incontrato troppi nemici.');
    byId('playAgain').focus({preventScroll:true});
  }
  function start(retry=false){
    resetInput();cancelAnimationFrame(frame);
    const level=levels[levelIndex],maze=retry&&round?round.maze:buildMaze(level),now=performance.now();
    round={...maze,maze,level,world:worlds[worldIndex],character:worlds[worldIndex].choices[characterIndex],characterIndex,
      lives:3,shield:0,readyForMove:now,enemyTime:now+level.pace,finished:false,celebration:null,
      player:{cell:maze.start,from:maze.start,at:now,duration:116,facing:initialFacing(maze)},
      enemies:maze.enemies.map(path=>({path,index:0,sign:1,cell:path[0],from:path[0],at:now,duration:250,facing:aim(path[0],path[1],maze.width)}))};
    canvas.style.aspectRatio=round.width+' / '+round.height;
    byId('worldLabel').textContent=round.world.name+' · '+level.label;
    byId('setup').hidden=true;byId('results').hidden=true;byId('gameplay').hidden=false;
    resizeMap(round);render(round,now);hearts(round);
    announce('Raggiungi la casetta e schiva chi pattuglia il labirinto.');
    canvas.focus({preventScroll:true});
    lastFrame=now;frame=requestAnimationFrame(tick);
  }
  function changeCell(actor,newCell,now,width){
    actor.from=actor.cell;actor.cell=newCell;actor.at=now;
    actor.facing=aim(actor.from,newCell,width);
  }
  function collide(r,now){
    if(now<r.shield)return false;
    const [px,py]=movingPosition(r,r.player,now);
    const hit=r.enemies.some(enemy=>{
      const [x,y]=movingPosition(r,enemy,now);
      return Math.hypot(x-px,y-py)<tile*.59;
    });
    if(!hit)return false;
    r.lives--;hearts(r);
    if(!r.lives){finish(r,false);return true;}
    r.player.cell=r.player.from=r.start;r.player.facing=initialFacing(r);
    r.readyForMove=now+320;r.shield=now+1250;
    announce('Ops, un nemico! Torni alla partenza. Vite: '+r.lives+'.');
    return true;
  }
  function tick(now){
    const r=round;if(!r||r.finished)return;
    if(r.celebration!==null){
      render(r,now);
      if(now-r.celebration>=celebrationLength())finish(r,true);
      else frame=requestAnimationFrame(tick);
      return;
    }
    if(r.pixelDensity!==(window.devicePixelRatio||1))resizeMap(r);
    if(now-lastFrame>900){r.enemyTime=now+r.level.pace;r.readyForMove=now;}
    lastFrame=now;
    if(now>=r.enemyTime){
      r.enemyTime=now+r.level.pace;
      for(const enemy of r.enemies){
        if(!enemy.path[enemy.index+enemy.sign])enemy.sign*=-1;
        enemy.index+=enemy.sign;
        changeCell(enemy,enemy.path[enemy.index],now,r.width);
      }
    }
    if(!collide(r,now)){
      if(r.player.cell===r.goal&&now>=r.player.at+r.player.duration){
        r.celebration=now;resetInput();announce('Sei a casa!');render(r,now);
        frame=requestAnimationFrame(tick);return;
      }
      if(now>=r.readyForMove){
        const direction=request||Array.from(held.values()).at(-1);
        request=null;
        if(direction){
          const [dx,dy]=directions[direction],next=r.player.cell+dx+dy*r.width;
          r.readyForMove=now+r.player.duration+13;
          if(r.pass[next])changeCell(r.player,next,now,r.width);
        }
      }
    }
    render(r,now);
    if(!r.finished)frame=requestAnimationFrame(tick);
  }
  function press(key,direction){
    if(!round||round.finished||round.celebration!==null)return;
    held.delete(key);held.set(key,direction);request=direction;
  }
  document.addEventListener('keydown',e=>{
    const d=arrows[e.key];
    if(!d||!round||round.finished)return;
    e.preventDefault();
    if(!e.repeat)press(e.key,d);
  });
  document.addEventListener('keyup',e=>held.delete(e.key));
  for(const button of pad){
    const d=button.dataset.d;
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      button.setAttribute('data-active','');press('touch'+e.pointerId,d);
    });
    const up=e=>{button.removeAttribute('data-active');held.delete('touch'+e.pointerId);};
    for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,up);
    // Native keyboard activation on a focused directional button gives one step.
    button.addEventListener('click',e=>{if(e.detail===0&&round&&!round.finished&&round.celebration===null)request=d;});
  }
  window.addEventListener('blur',resetInput);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput()});
  byId('start').onclick=()=>start();
  byId('playAgain').onclick=()=>start(!round.won);
  byId('backSetup').onclick=()=>{
    cancelAnimationFrame(frame);resetInput();round=null;
    byId('gameplay').hidden=true;byId('setup').hidden=false;
    byId('worlds').children[worldIndex].focus();
  };
})();
