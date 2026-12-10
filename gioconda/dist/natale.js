(()=>{
  const byId=id=>document.getElementById(id);
  const art=christmasArt;
  const canvas=byId('treeStage'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  const entries=new Map(art.catalogue.flatMap(({entries})=>entries.map(entry=>[entry.key,entry])));
  const backgroundPaths=['natale-sfondi/0.jpg','natale-sfondi/1.jpg','natale-sfondi/2.jpg','natale-sfondi/3.jpg','natale-sfondi/4.jpg','natale-sfondi/5.jpg','natale-sfondi/6.jpg','natale-sfondi/7.jpg','natale-sfondi/8.jpg','natale-sfondi/9.jpg'];
  const photos=backgroundPaths.map(path=>{
    const image=new Image();image.addEventListener('load',()=>dirty=true);image.src=path;return image;
  });
  const sceneFields=['treeType','backdrop','snow','glow'];
  const editorFields=['color','size','x','y','angle'];
  const key='gioconda.natale.v1';
  const history=[];
  const maxObjects=180;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  let nextId=1,selected=0,tab='palle',drag=null,dirty=true,lastFrame=0,phase=0,saved=null;
  const treeDefault={id:0,x:352,y:320,size:1,color:art.trees[0][1],angle:0};
  function fresh(){return {treeType:0,backdrop:6,snow:0,glow:1,tree:{...treeDefault},objects:[]};}
  let state=fresh();
  function makeObject(type,x,y,size=1,angle=0){
    return {id:nextId++,type,x,y,size,angle,color:entries.get(type).color,behind:false};
  }
  function validObject(o){
    return o&&Number.isInteger(o.id)&&typeof o.color==='string'&&/^#[a-f0-9]{6}$/i.test(o.color)
      && Number.isFinite(o.size)&&o.size>=.35&&o.size<=2.5
      && Number.isFinite(o.x)&&Number.isFinite(o.y)&&Number.isFinite(o.angle);
  }
  try{
    const previous=JSON.parse(localStorage.getItem(key));
    if(previous&&validObject(previous.tree)&&Array.isArray(previous.objects)
      && previous.objects.every(o=>validObject(o)&&entries.has(o.type))){
      saved=previous;
      for(const field of sceneFields){
        const limit={treeType:art.trees.length,backdrop:art.backgrounds.length,snow:4,glow:2}[field];
        if(!Number.isInteger(saved[field])||saved[field]<0||saved[field]>=limit)saved[field]=fresh()[field];
      }
    }
  }catch{}
  function saveState(){
    if(phase!==2)return;
    const serialized=JSON.stringify(state);
    saved=JSON.parse(serialized);
    try{localStorage.setItem(key,serialized)}catch{}
  }
  function remember(){
    history.push(JSON.stringify(state));
    if(history.length>35)history.shift();
    byId('undo').disabled=false;
  }
  function announce(message){byId('help').textContent=message;}
  function lookup(){return selected?state.objects.find(o=>o.id===selected)||state.tree:state.tree}
  function updateList(){
    const counts=new Map();
    const options=[new Option('Albero',0)];
    for(const o of state.objects){
      const name=entries.get(o.type).name;
      counts.set(name,(counts.get(name)||0)+1);
      const n=counts.get(name);
      options.push(new Option(name+(n>1?' '+n:''),o.id));
    }
    byId('objects').replaceChildren(...options);
  }
  function updateEditor(){
    const edit=lookup();selected=edit.id;byId('objects').value=String(selected);
    byId('editorTitle').textContent=selected?entries.get(edit.type).name:'Albero';
    for(const field of editorFields)byId(field).value=edit[field];
    for(const action of ['duplicate','front','behind','remove'])byId(action).disabled=!selected;
    dirty=true;
  }
  function commit(listChanged=false){
    if(listChanged)updateList();
    updateEditor();updateCount();saveState();
  }
  function updateCount(){
    const n=state.objects.length;
    byId('pickedCount').textContent=n===0?'':n===1?'1 elemento':n+' elementi';
  }
  function add(entry){
    if(state.objects.length>=maxObjects){announce('La scena è piena. Togli un pezzo per aggiungerne un altro.');return}
    remember();
    const tree=state.tree;
    const floor=entry.group==='regali'||entry.group==='presepe',top=entry.group==='puntali';
    const wide=art.radius(entry.shape)>55;
    const count=state.objects.filter(o=>o.band===(floor?'ground':top?'top':wide?'wide':'branch')).length;
    const spiral=count*2.399;
    const row=count%12;
    const kind=art.trees[state.treeType][4];
    const peak={palm:-190,oak:-156,olive:-152,cactus:-181,ice:-196,apple:-229}[kind]??-232;
    const hanging=kind==='palm'?-133+(row%5)*15:-150+row*26;
    const localY=top?peak+Math.min(count,3)*18:floor?220+(count%3)*16:wide?-77+(count%6)*49:hanging;
    const span=art.trees[state.treeType][2]*(37+(localY+150)*.28);
    const localX=top?count===0?0:Math.sin(spiral)*45:floor?(count%2===0?-1:1)*(83+(Math.floor(count/2)%4)*34):wide?0:Math.sin(spiral)*span;
    const rotation=tree.angle*Math.PI/180;
    const x=clamp(tree.x+(localX*Math.cos(rotation)-localY*Math.sin(rotation))*tree.size,25,675);
    const y=clamp(tree.y+(localX*Math.sin(rotation)+localY*Math.cos(rotation))*tree.size,30,665);
    const object=makeObject(entry.key,x,y,floor?1.12:wide?1.24:.85);
    object.band=floor?'ground':top?'top':wide?'wide':'branch';
    state.objects.push(object);selected=object.id;commit(true);
    announce(entry.name+' aggiunto.');
  }
  const tabs=byId('tabs'),catalogue=byId('catalogue');
  const thumbnails=new Map();
  function thumbnail(entry){
    if(!thumbnails.has(entry.key)){
      const sample=document.createElement('canvas');
      sample.width=80;sample.height=80;
      art.piece(sample.getContext('2d'),{id:0,x:40,y:40,size:Math.min(1.13,33/art.radius(entry.shape)),angle:0,color:entry.color},entry);
      thumbnails.set(entry.key,sample.toDataURL());
    }
    return thumbnails.get(entry.key);
  }
  function showTab(group){
    tab=group.key;
    for(const button of tabs.children)button.setAttribute('aria-pressed',String(button.dataset.tab===tab));
    catalogue.replaceChildren();
    for(const entry of group.entries){
      const button=document.createElement('button'),img=document.createElement('img');
      button.type='button';img.alt='';img.src=thumbnail(entry);
      button.append(img,document.createTextNode(entry.name));
      button.onclick=()=>add(entry);catalogue.append(button);
    }
  }
  for(const group of art.catalogue){
    const button=document.createElement('button');
    button.type='button';button.textContent=group.title;button.dataset.tab=group.key;button.onclick=()=>showTab(group);tabs.append(button);
  }
  showTab(art.catalogue[0]);
  for(const [field,labels] of [['treeType',art.trees.map(t=>t[0])],['backdrop',art.backgrounds]]){
    byId(field).replaceChildren(...labels.map((label,i)=>new Option(label,i)));
  }
  const sizes=[['Piccolo',.66],['Medio',1],['Grande',1.22]];
  function syncWizard(){
    byId('treeColor').value=state.tree.color;
    for(const button of byId('treeSwatches').children)button.setAttribute('aria-pressed',String(button.value===state.tree.color));
    for(const button of byId('treePicker').children)button.setAttribute('aria-pressed',String(Number(button.value)===state.treeType));
    for(const button of byId('treeSizes').children)button.setAttribute('aria-pressed',String(Number(button.value)===state.tree.size));
    byId('resume').hidden=!saved;
  }
  function showPhase(value,focusId){
    phase=value;
    byId('board').dataset.step=value;
    canvas.tabIndex=value===2?0:-1;
    byId('treeWizard').hidden=value!==0;
    byId('decorationPicker').hidden=value===0;
    byId('decorationNav').hidden=value!==1;
    byId('decorationHint').hidden=value!==1;
    byId('stageActions').hidden=value===0;
    byId('save').hidden=value!==2;
    byId('sceneSettings').hidden=value!==2;
    byId('editor').hidden=value!==2;
    for(let i=0;i<3;i++){
      const label=byId('step'+i);
      if(i===value)label.setAttribute('aria-current','step');
      else label.removeAttribute('aria-current');
    }
    selected=0;
    syncOptions();syncWizard();updateList();updateEditor();updateCount();
    byId('undo').disabled=!history.length;
    if(focusId)byId(focusId).focus({preventScroll:true});
  }
  for(const [index,tree] of art.trees.entries()){
    const button=document.createElement('button'),img=document.createElement('img'),preview=document.createElement('canvas');
    preview.width=100;preview.height=100;
    art.tree(preview.getContext('2d'),{...treeDefault,x:50,y:50,size:.19,color:tree[1]},index);
    img.alt='';img.src=preview.toDataURL();button.type='button';button.value=String(index);
    button.append(img,document.createTextNode(tree[0]));
    button.onclick=()=>{
      if(state.treeType===index)return;
      remember();state.treeType=index;state.tree.color=tree[1];syncWizard();dirty=true;
    };
    byId('treePicker').append(button);
  }
  for(const [label,size] of sizes){
    const button=document.createElement('button');button.type='button';button.textContent=label;button.value=String(size);
    button.onclick=()=>{
      if(size===state.tree.size)return;
      remember();
      const ratio=size/state.tree.size;
      for(const o of state.objects){
        o.x=clamp(state.tree.x+(o.x-state.tree.x)*ratio,25,675);
        o.y=clamp(state.tree.y+(o.y-state.tree.y)*ratio,30,665);
      }
      state.tree.size=size;syncWizard();dirty=true;
    };
    byId('treeSizes').append(button);
  }
  function setTreeColor(color){
    state.tree.color=color;syncWizard();dirty=true;
  }
  for(const [name,color] of [['Verde bosco','#267359'],['Azzurro','#51a3c4'],['Rosso','#cb4d50'],['Rosa','#e985a6'],['Oro','#c79a4d'],['Bianco','#d9e8ea']]){
    const button=document.createElement('button');button.type='button';button.value=color;
    button.style.setProperty('--swatch',color);button.title=name;button.setAttribute('aria-label',name);
    button.onclick=()=>{remember();setTreeColor(color)};
    byId('treeSwatches').append(button);
  }
  byId('treeColor').oninput=e=>setTreeColor(e.target.value);
  byId('toDecorations').onclick=()=>showPhase(1,'backTree');
  byId('backTree').onclick=()=>showPhase(0,'toDecorations');
  byId('toRefine').onclick=()=>{showPhase(2,'objects');saveState()};
  byId('resume').onclick=()=>{
    if(!saved)return;
    state=JSON.parse(JSON.stringify(saved));
    nextId=Math.max(0,...state.objects.map(o=>o.id))+1;
    history.length=0;showPhase(2,'objects');
  };
  byId('newTree').onclick=()=>{
    state=fresh();nextId=1;history.length=0;showPhase(0,'toDecorations');
  };
  function syncOptions(){for(const field of sceneFields)byId(field).value=String(state[field]);}
  for(const field of sceneFields)byId(field).onchange=()=>{
    remember();state[field]=Number(byId(field).value);
    if(field==='treeType'){state.tree.color=art.trees[state.treeType][1];selected=0}
    commit();
  };
  byId('objects').onchange=()=>{selected=Number(byId('objects').value);updateEditor()};
  for(const field of editorFields){
    const input=byId(field);
    let changing=false;
    input.oninput=()=>{
      if(!changing){remember();changing=true}
      lookup()[field]=field==='color'?input.value:Number(input.value);dirty=true;
    };
    input.onchange=()=>{changing=false;saveState()};
    input.onblur=()=>{changing=false;saveState()};
  }
  byId('duplicate').onclick=()=>{
    if(!selected)return;
    if(state.objects.length>=maxObjects){announce('La scena è piena. Togli un pezzo per continuare.');return}
    remember();
    const copy={...lookup(),id:nextId++,x:clamp(lookup().x+22,25,675),y:clamp(lookup().y+16,30,665)};
    state.objects.push(copy);selected=copy.id;commit(true);
  };
  byId('remove').onclick=()=>{
    if(!selected)return;
    remember();state.objects=state.objects.filter(o=>o.id!==selected);
    selected=0;commit(true);announce('Oggetto tolto. Puoi usare Annulla.');
  };
  for(const button of ['front','behind'])byId(button).onclick=()=>{
    if(!selected)return;
    remember();
    const object=lookup();object.behind=button==='behind';
    state.objects=state.objects.filter(o=>o.id!==selected);
    if(object.behind)state.objects.unshift(object);else state.objects.push(object);
    commit(true);
  };
  byId('undo').onclick=()=>{
    if(!history.length)return;
    state=JSON.parse(history.pop());
    byId('undo').disabled=!history.length;
    syncOptions();syncWizard();commit(true);announce('Ultima modifica annullata.');
  };
  function position(e){
    const rect=canvas.getBoundingClientRect();
    return [(e.clientX-rect.left)*700/rect.width,(e.clientY-rect.top)*700/rect.height];
  }
  function findAt(x,y){
    function has(o){
      const shape=entries.get(o.type).shape, r=art.radius(shape)*o.size;
      const a=o.angle*Math.PI/180,dx=x-o.x,dy=y-o.y;
      return Math.abs(Math.cos(a)*dx+Math.sin(a)*dy)<=r&&Math.abs(Math.cos(a)*dy-Math.sin(a)*dx)<=Math.min(r,30*o.size);
    }
    const reversed=[...state.objects].reverse();
    const front=reversed.find(o=>!o.behind&&has(o));
    if(front)return front;
    const tree=state.tree,dx=x-tree.x,dy=y-tree.y,a=tree.angle*Math.PI/180;
    const lx=(dx*Math.cos(a)+dy*Math.sin(a))/tree.size,ly=(dy*Math.cos(a)-dx*Math.sin(a))/tree.size;
    const [, ,width,layers,kind]=art.trees[state.treeType];
    const silhouette=layers?45+clamp((ly+240)/430,0,1)*145
      :kind==='palm'&&ly>-36?32:kind==='palm'?171:148;
    const w=width*silhouette;
    if(ly>-240&&ly<228&&Math.abs(lx)<w)return tree;
    return reversed.find(o=>o.behind&&has(o));
  }
  canvas.onpointerdown=e=>{
    if(phase!==2||e.button!==0||drag)return;
    const [x,y]=position(e),object=findAt(x,y);
    if(!object)return;
    selected=object.id;updateEditor();
    drag={pointer:e.pointerId,x,y,ox:object.x,oy:object.y,object,moved:false};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    const [x,y]=position(e),dx=x-drag.x,dy=y-drag.y;
    if(!drag.moved){
      if(Math.hypot(dx,dy)<2)return;
      remember();drag.moved=true;
    }
    drag.object.x=clamp(Math.round(drag.ox+dx),25,675);
    drag.object.y=clamp(Math.round(drag.oy+dy),30,665);
    updateEditor();
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(drag?.pointer===e.pointerId){if(drag.moved)saveState();drag=null}
  };
  canvas.onkeydown=e=>{
    const direction={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(phase!==2||!direction)return;
    e.preventDefault();
    const object=lookup(),step=e.shiftKey?12:3;
    if(!e.repeat)remember();
    object.x=clamp(object.x+direction[0]*step,25,675);object.y=clamp(object.y+direction[1]*step,30,665);commit();
  };
  const flakes=Array.from({length:150},(_,i)=>({x:(i*137.5)%700,y:(i*83.3)%700,r:.5+(i%11)*.19,v:16+i%31,phase:i*1.72}));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function draw(time,selection=true){
    const photo=photos[state.backdrop];
    ctx.clearRect(0,0,700,700);
    if(photo.complete&&photo.naturalWidth)ctx.drawImage(photo,0,0,700,700);
    else{ctx.fillStyle='#213e50';ctx.fillRect(0,0,700,700)}
    const floor=ctx.createRadialGradient(state.tree.x,state.tree.y+185,12,state.tree.x,state.tree.y+185,278);
    floor.addColorStop(0,'#f8cb7840');floor.addColorStop(1,'#f8cb7800');
    art.ellipse(ctx,state.tree.x,state.tree.y+188,277,125,floor);
    if(state.snow)for(let i=0;i<state.snow*14;i++){
      const f=flakes[i];art.ellipse(ctx,(f.x+time*8)%700,(f.y+time*f.v*.7)%700,f.r*.78,f.r*.78,'#f6fbff80');
    }
    for(const o of state.objects)if(o.behind)art.piece(ctx,o,entries.get(o.type),time,state.glow&&!reduce.matches);
    art.tree(ctx,state.tree,state.treeType);
    for(const o of state.objects)if(!o.behind)art.piece(ctx,o,entries.get(o.type),time,state.glow&&!reduce.matches);
    if(state.snow)for(let i=46;i<46+state.snow*33;i++){
      const f=flakes[i],wind=state.snow===3?39:12;
      art.ellipse(ctx,(f.x+time*wind+Math.sin(time+f.phase)*16+700)%700,(f.y+time*f.v)%700,f.r,f.r,'#f5fbffbe');
    }
    if(phase===2&&selection&&(selected||drag)){
      const o=lookup(),r=o.id?art.radius(entries.get(o.type).shape)*o.size+4:45;
      ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.angle*Math.PI/180);ctx.strokeStyle='#fff4c2';
      ctx.setLineDash([5,4]);ctx.lineWidth=1.8;ctx.strokeRect(-r,-Math.min(r,33*o.size),2*r,2*Math.min(r,33*o.size));ctx.restore();
    }
  }
  byId('save').onclick=()=>{
    if(drag)return;
    draw(reduce.matches?0:performance.now()/1000,false);
    const link=document.createElement('a');
    link.download='Il-mio-albero-di-Natale.png';link.href=canvas.toDataURL('image/png');link.click();
    dirty=true;announce('Foto pronta.');
  };
  function tick(now){
    if(dirty||(!reduce.matches&&(state.snow||state.glow)&&now-lastFrame>=38)){
      draw(reduce.matches?0:now/1000);lastFrame=now;dirty=false;
    }
    requestAnimationFrame(tick);
  }
  reduce.addEventListener?.('change',()=>dirty=true);
  showPhase(0);
  christmasMusic(byId('music'));
  requestAnimationFrame(tick);
})();
