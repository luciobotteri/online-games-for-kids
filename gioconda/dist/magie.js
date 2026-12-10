window.createMagicStage = ({canvas,ball,star,pill,surface,character,wizardCharacter,act,time,byId,reduce}) => {
  const tau=2*Math.PI;
  const colors=['#ffbf57','#60ead5','#ab8ef0','#f17da4','#79acff','#ffdc91'];
  const lowBall=surface(Array.from({length:9},(_,i)=>[-Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]),16);
  const brim=surface([[-1,.02],[-.96,.97],[-.65,1],[.55,.97],[1,.02]],26);
  const topHat=surface([[-1,.88],[-.93,1],[.88,1],[1,.90],[1,.01]],26);
  const ridge=surface([[-1,.02],[-.90,1],[.90,1],[1,.02]],8);
  const cone=surface([[-1,.012],[-.96,.07],[.88,1],[1,.99],[1,.02]],32);
  const scoops=['#f38ba8','#a6d881','#d3a078','#b996ea','#ffd780','#85dce0','#f39a66','#f5e1b5'];
  const toppingNames=['Zuccherini colorati!','Gocce di cioccolato!','Glassa alla fragola!'];
  const gelato=9;
  const iceCreamPrompts=['Fallo crescere!','Aggiungi un gusto!','Un altro gusto!','Ancora un gusto!','Metti il topping!','Manca la ciliegina!'];
  const identity=[[1,0,0],[0,1,0],[0,0,1]];
  const surpriseCostumes=[1,2,4,5,6,9,10];
  const hats=[0,3,4,5,6,7,8,9,10,11,1];
  const balloons=['Drago','Robot','Anatra','Pianeta','Volpe','Piovra','Astronauta','Torta'];
  const styles={'Drago':2,'Robot':1,'Volpe':5,'Astronauta':10};
  let spell=null, dropped=null, previousSpell=0, lastReveal=-1;
  let spellBag=[0,gelato], revealBag=[];
  function shuffled(count,prevent){
    const deck=Array.from({length:count},(_,i)=>i);
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
    }
    if(deck[0]===prevent)deck.push(deck.shift());
    return deck;
  }
  const fade=(t,end)=>Math.max(0,Math.min(1,(end-t)*2.2));
  function spin(angle){
    const c=Math.cos(angle),s=Math.sin(angle);
    return [[c,0,-s],[0,1,0],[s,0,c]];
  }
  function transform(items,x,y,z,scale,angle){
    const basis=spin(angle);
    const rotate=([a,b,c])=>[a*basis[0][0]+c*basis[2][0],b,a*basis[0][2]+c*basis[2][2]];
    return items.map(item=>{
      const p=rotate(item.p);
      return {...item,p:[x+p[0]*scale,y+p[1]*scale,z+p[2]*scale],
        size:item.size.map(v=>v*scale),basis:item.basis.map(rotate)};
    });
  }
  const names=[
    'Un palloncino misterioso…','Il sistema solare ha perso l’equilibrio!',
    'Il cappello ha fatto le uova!','La piovra ruba le stelle!',
    'Una torta ha appena acceso i motori!','La gravità si è messa sottosopra!',
    'Un trombone sputa pianeti!','Una porta per un corridoio impossibile!',
    'Una nuvola si è messa a mungere il cielo!','Un gelato da mago!'
  ];
  // Key moments in the existing animation. Each segment waits for its own click.
  const steps=[
    [[.48,.65],[1.22,.65],[1.88,.65],[2.43,.68],[5.16,2.18]],
    [[.67,.67],[2.05,.82],[5.16,1.58]],
    [[.52,.62],[1.03,.72],[5.16,2.0]],
    [[.46,.65],[1.38,.80],[5.16,1.65]],
    [[.55,.65],[1.46,.82],[5.16,1.65]],
    [[.66,.68],[1.50,.84],[5.16,1.65]],
    [[.44,.63],[1.25,.78],[5.16,1.65]],
    [[.49,.65],[1.33,.81],[5.16,1.65]],
    [[.45,.65],[1.41,.84],[5.16,1.65]],
    [[1,.58],[2,.68],[3,.62],[4,.62],[5,.62],[6,.77],[7.65,1.86]]
  ];
  const hint=byId('magicHint'), status=byId('magicStatus');
  const audio=window.createMagicAudio(byId('magicSound'));
  let reaction=null, lastInput=0, sleepStart=null, wakeStart=null;
  let nextBlink=1.6+Math.random()*2, blink=null;
  const idleLimit=25;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>t*t*(3-2*t);
  function prompt(text){hint.textContent=text;hint.hidden=false;}
  function startStep(now){
    const sequence=steps[spell.kind];
    const [target,duration]=sequence[spell.step];
    spell.segment={from:spell.step===0?0:sequence[spell.step-1][0],target,start:now,duration};
    hint.hidden=true;
    act('cast',Math.min(.62,duration));
    audio.play(spell.kind,spell.step);
  }
  function cast(event){
    const now=time();
    if(spell?.segment||dropped)return;
    audio.unlock();
    lastInput=now;
    if(sleepStart!==null){
      sleepStart=null;
      wakeStart=now;
      blink=null;
      nextBlink=now+1.6;
    }
    if(spell){
      spell.step++;
      startStep(now);
      return;
    }
    if(Math.random()<.05){
      dropped={start:now,hit:false};
      reaction=null;
      hint.hidden=true;
      status.textContent='Ops! Gli è caduta la bacchetta!';
      audio.play('oops');
      return;
    }
    if(!spellBag.length)spellBag=shuffled(names.length,previousSpell);
    previousSpell=spellBag.shift();
    const rect=canvas.getBoundingClientRect();
    const posX=event&&event.detail>0?(event.clientX-rect.left)/rect.width:.67;
    const posY=event&&event.detail>0?(event.clientY-rect.top)/rect.height:.51;
    spell={kind:previousSpell,step:0,ink:Math.floor(Math.random()*colors.length),
      x:.95+Math.max(-.55,Math.min(.62,(posX-.65)*1.5)),
      y:2.55+Math.max(-.32,Math.min(.27,(.5-posY)*.75)),
      seed:Math.random()*tau};
    if(spell.kind===0){
      if(!revealBag.length)revealBag=shuffled(balloons.length,lastReveal);
      lastReveal=revealBag.shift();spell.reveal=balloons[lastReveal];
    }
    if(spell.kind===gelato){
      spell.flavors=shuffled(scoops.length,-1).slice(0,4).map(i=>scoops[i]);
      spell.topping=Math.floor(Math.random()*toppingNames.length);
    }
    reaction=null;
    status.textContent=names[spell.kind];
    startStep(now);
  }
  function advance(now){
    if(!spell)return 0;
    const segment=spell.segment;
    if(!segment)return steps[spell.kind][spell.step][0];
    const elapsed=now-segment.start;
    if(elapsed<segment.duration){
      const fraction=elapsed/segment.duration;
      return segment.from+(segment.target-segment.from)*smooth(fraction);
    }
    const last=spell.step===steps[spell.kind].length-1;
    spell.segment=null;
    if(last){
      spell=null;
      prompt('✦  Un’altra magia');
    }else{
      const text=spell.kind===0
        ? ['Ancora!','Più grande!','Ancora più grande!','Fallo scoppiare!'][spell.step]
        : spell.kind===gelato?iceCreamPrompts[spell.step]:'✦  Continua la magia';
      prompt(text);
      status.textContent=spell.kind===gelato&&spell.step===5?toppingNames[spell.topping]+' '+text:text;
    }
    return segment.target;
  }
  function sleepyPose(now){
    if(!spell?.segment && now-lastInput>=idleLimit){
      if(sleepStart===null){
        sleepStart=now;
        blink=null;
        if(!hint.hidden)hint.textContent='✦  Sveglia il mago';
      }
      const elapsed=now-sleepStart;
      const settled=smooth(Math.min(1,elapsed/.94));
      return {blink:Math.min(1,elapsed/.33),nod:(.33+.033*Math.sin(elapsed*2))*settled,sleep:elapsed};
    }
    if(wakeStart!==null){
      const awake=Math.min(1,(now-wakeStart)/.24);
      if(awake<1)return {blink:1-smooth(awake),nod:.30*(1-smooth(awake))};
      wakeStart=null;
    }
    if(!blink && now>=nextBlink){
      const doze=!spell?.segment && now-lastInput>=3 && Math.random()<.30;
      const closed=doze?.46+Math.random()*.87:.035+Math.random()*.045;
      blink={start:now,closed,duration:closed+(doze?.42:.14),doze};
    }
    if(!blink)return {blink:0,nod:0};
    const age=now-blink.start;
    if(age>=blink.duration){
      blink=null;
      nextBlink=now+1.7+Math.random()*3.2;
      return {blink:0,nod:0};
    }
    const edge=(blink.duration-blink.closed)/2;
    const closure=smooth(Math.min(1,age/edge,(blink.duration-age)/edge));
    return {blink:closure,nod:blink.doze?closure*.13:0};
  }
  function fumble(now){
    if(!dropped)return null;
    const age=now-dropped.start;
    if(age>=2.65){
      dropped=null;
      prompt('✦  Riprova la magia');
      status.textContent='Bacchetta recuperata!';
      return null;
    }
    if(age>=.80&&!dropped.hit){dropped.hit=true;audio.play('clack');}
    const reach=smooth(clamp((age-1.10)/.60))*smooth(clamp((2.48-age)/.77));
    return {age,reach};
  }
  function wizardPose(now){
    const drop=fumble(now);
    if(drop){
      const surprise=smooth(clamp((drop.age-.13)*5))*smooth(clamp((1.27-drop.age)*3));
      return {turn:0,expression:'surprise',amount:surprise,nod:drop.reach*.39,drop};
    }
    let turn=0, expression='', amount=0;
    if(spell?.segment){
      const {start,duration}=spell.segment;
      const elapsed=now-start;
      const hold=Math.min(.98,duration*.82);
      const toward=Math.min(1,elapsed/.19,Math.max(0,(hold-elapsed)/.22));
      turn=(.79+.10*(spell.x-.95))*smooth(toward);
      if(elapsed>=hold&&spell.step===steps[spell.kind].length-1&&!reaction){
        const faces=['smile','tongue','wink'];
        reaction={face:faces[Math.floor(Math.random()*faces.length)],start:now};
      }
    }
    if(reaction){
      const age=now-reaction.start;
      expression=reaction.face;
      amount=Math.max(0,Math.min(1,age/.15,(1.18-age)/.23));
    }
    return {turn,expression,amount,...sleepyPose(now)};
  }
  document.addEventListener('click',cast);
  document.addEventListener('keydown',event=>{
    const space=event.code==='Space'||event.key===' ';
    const enter=event.key==='Enter';
    const control=event.target.closest?.('button,a');
    if((!space&&!enter)||(control&&control!==hint))return;
    event.preventDefault();
    if(!event.repeat)cast();
  });
  window.addEventListener('message',event=>{
    if(window.parent!==window&&event.source===window.parent&&event.data==='gioconda:cast-magic')cast();
  });

  function scene(){
    const now=time();
    const t=advance(now);
    const pose=wizardPose(now);
    const items=transform(wizardCharacter(pose),-2.27,.20,0,.68,pose.turn);
    function shape(mesh,p,size,color,basis=identity){
      if(size.some(v=>v<=.002))return;
      items.push({mesh,p,size,color,basis});
    }
    function bead(x,y,z,a,b,c,color){shape(lowBall,[x,y,z],[a,b,c],color);}
    function rod(a,b,r,color){
      const d=b.map((v,i)=>v-a[i]), length=Math.hypot(...d);
      if(length<.0001)return;
      const along=d.map(v=>v/length), norm=Math.hypot(along[0],along[1]);
      const across=norm>1e-4?[along[1]/norm,-along[0]/norm,0]:[1,0,0];
      const normal=[across[1]*along[2],-across[0]*along[2],across[0]*along[1]-across[1]*along[0]];
      shape(ridge,a.map((v,i)=>(v+b[i])/2),[r,length/2+r*.2,r],color,[across,along,normal]);
    }
    function sparkle(x,y,z,r,color,angle=0){
      const c=Math.cos(angle),s=Math.sin(angle);
      shape(star,[x,y,z],[r,r,r*.29],color,[[c,s,0],[-s,c,0],[0,0,1]]);
    }
    function trail(x,y,z,t,ink,count=16){
      if(t<0||t>1.3)return;
      for(let i=0;i<count;i++){
        const a=i*2.399+ink, d=(.25+1.79*t)*(.60+.39*Math.sin(i*1.83)**2);
        sparkle(x+Math.cos(a)*d,y+Math.sin(a)*d-.24*t*t,z+.31*Math.sin(i),(.048+.084*(i%3)/2)*fade(t,1.3),colors[(i+ink)%colors.length],a+t);
      }
    }
    function duck(x,y,z,s,ink){
      bead(x,y,z,.32*s,.23*s,.37*s,ink);
      bead(x+.15*s,y+.26*s,z,.204*s,.204*s,.20*s,ink);
      bead(x+.34*s,y+.22*s,z+.06*s,.18*s,.073*s,.12*s,'#f99446');
      bead(x+.20*s,y+.32*s,z+.177*s,.032*s,.039*s,.025*s,'#251d44');
      bead(x-.09*s,y+.021*s,z+.22*s,.19*s,.103*s,.11*s,'#ffb857');
    }
    function planet(x,y,z,r,ink,angle){
      bead(x,y,z,r,r,r,ink);
      for(let k=0;k<22;k++){
        const a=k*tau/22+angle;
        bead(x+1.44*r*Math.cos(a),y+.55*r*Math.sin(a),z+.85*r*Math.sin(a),r*.18,r*.105,r*.15,colors[k%colors.length]);
      }
    }
    function cake(x,y,z,s,rising){
      shape(topHat,[x,y,z],[.51*s,.22*s,.45*s],'#cf689b');
      bead(x,y+.22*s,z,.52*s,.11*s,.46*s,'#ffe6c3');
      for(let j=0;j<5;j++){
        const a=j*tau/5;
        shape(pill,[x+.28*s*Math.cos(a),y+.40*s,z+.23*s*Math.sin(a)],[.034*s,.155*s,.034*s],colors[j]);
        bead(x+.28*s*Math.cos(a),y+.58*s,z+.23*s*Math.sin(a),.045*s,.079*s,.04*s,'#ffd966');
      }
      if(rising)for(let k=0;k<5;k++)bead(x+(k-2)*.11*s,y-.38*s-(k%2)*.17,z,.105*s,.26*s,.097*s,colors[k]);
    }
    function octopus(x,y,z,s,t){
      bead(x,y,z,.42*s,.38*s,.33*s,'#b178da');
      for(let k=0;k<8;k++){
        const a=k*tau/8;
        for(let j=1;j<5;j++){
          const length=(.20+.13*j)*s;
          const yy=y+(-.27+.11*j*Math.sin(t*4+a))*s;
          bead(x+length*Math.cos(a),yy,z+length*Math.sin(a),.11*s,.10*s,.11*s,'#b178da');
        }
      }
      for(const side of [-1,1]){
        bead(x+side*.14*s,y+.07*s,z+.30*s,.096*s,.122*s,.059*s,'#fff0d6');
        bead(x+side*.13*s,y+.08*s,z+.35*s,.043*s,.061*s,.026*s,'#32234e');
      }
    }
    function mini(style,x,y,z,s,a){
      if(s<=.002)return;
      const costume={body:style,face:style,legs:style,feet:style,lens:0};
      items.push(...transform(character(costume,hats[style]),x,y,z,s,a));
    }
    function reveal(fx,x,y,z,s,t){
      const name=fx.reveal;
      if(name in styles)mini(styles[name],x,y-.62*s,z,.32*s,t*2);
      else if(name==='Anatra')duck(x,y,z,s,'#ffce54');
      else if(name==='Pianeta')planet(x,y,z,.43*s,'#a67ae7',t);
      else if(name==='Piovra')octopus(x,y,z,s,t);
      else cake(x,y,z,s,false);
    }
    function iceCream(fx,t){
      const {x,flavors,topping}=fx, y=.68, z=.18;
      const size=(.52+.51*clamp(t-1))*clamp(t)*fade(t,7.65);
      if(size<.01)return;
      shape(cone,[x,y+.56*size,z],[.52*size,.60*size,.48*size],'#cc8e54');
      // Baked waffle ridges follow the taper on both sides of the cone.
      for(let ring=0;ring<4;ring++){
        const h=.19+ring*.21;
        const radius=.52*((h+.04)/1.20)+.038;
        for(let i=0;i<12;i++){
          const a=(i+(ring%2)*.5)*tau/12;
          const b=a+.26;
          const x1=x+radius*Math.cos(a)*size, z1=z+radius*.92*Math.sin(a)*size;
          const r2=radius+.065;
          rod([x1,y+h*size,z1],[x+r2*Math.cos(b)*size,y+(h+.145)*size,z+r2*.92*Math.sin(b)*size],.017*size,'#a7643b');
          rod([x1,y+h*size,z1],[x+r2*Math.cos(a-.26)*size,y+(h+.145)*size,z+r2*.92*Math.sin(a-.26)*size],.017*size,'#ebad71');
        }
      }
      let top;
      for(let i=0;i<4;i++){
        const appear=clamp(t-(i?i+1:0));
        if(appear<=.001)break;
        const r=(.59-i*.046)*size*appear;
        const cy=y+(1.27+i*.51)*size;
        shape(ball,[x,cy,z],[r,.93*r,.90*r],flavors[i]);
        for(let k=0;k<11;k++){
          const a=k*tau/11;
          bead(x+.80*r*Math.cos(a),cy-.37*r,z+.75*r*Math.sin(a),.24*r,.20*r,.22*r,flavors[i]);
        }
        top={cy,r};
      }
      if(!top)return;
      const coat=clamp(t-5);
      if(coat>0){
        const {r,cy}=top;
        if(topping===2){
          shape(ball,[x,cy+.66*r,z],[.80*r*coat,.31*r*coat,.72*r*coat],'#d74684');
          for(let k=0;k<6;k++){
            const a=k*tau/6, height=(.12+.09*(k%3))*r;
            bead(x+.82*r*Math.cos(a),cy+.28*r-height*.5,z+.75*r*Math.sin(a),.056*coat,height*coat,.054*coat,'#d74684');
          }
        }else{
          for(let k=0;k<22*coat;k++){
            const a=k*2.399+fx.seed, d=.29+.59*((k*7)%23)/23;
            const px=x+d*r*Math.cos(a), pz=z+d*r*.90*Math.sin(a), py=cy+Math.sqrt(1-d*d)*r*.93;
            if(topping===1)bead(px,py,pz,.043*size,.040*size,.045*size,'#48262b');
            else rod([px-.04*size*Math.cos(a),py,pz-.04*size*Math.sin(a)],[px+.04*size*Math.cos(a),py+.025*size,pz+.04*size*Math.sin(a)],.019*size,colors[k%colors.length]);
          }
        }
      }
      const cherry=clamp(t-6);
      if(cherry>0){
        const cy=top.cy+top.r*.91+.115*size+(1-cherry)*.66;
        const r=.125*size*cherry;
        shape(ball,[x,cy,z],[r,r,r],'#d42d54');
        bead(x-.033*size,cy+.043*size,z+.107*size,.028*size,.022*size,.011*size,'#ffa0ad');
        rod([x,cy+r*.75,z],[x+.026*size,cy+.216*size,z-.02*size],.016*size,'#633b36');
        rod([x+.026*size,cy+.216*size,z-.02*size],[x+.126*size,cy+.274*size,z-.04*size],.014*size,'#633b36');
        trail(x,cy,z+.5,Math.max(0,t-6.64),fx.ink,12);
      }
    }
    if(spell){
      const fx=spell,{x,y,ink,kind,seed,step}=fx;
      const scale=fade(t,5.1),z=.12;
      const sparkTime=spell.segment?now-spell.segment.start:1;
      if(sparkTime<.68){
        for(let k=0;k<7;k++){
          const u=Math.min(1,sparkTime*2.5-k*.067);
          if(u>0)sparkle(-1.37+(x+1.37)*u,1.61+(y-1.09)*u+.27*Math.sin(u*Math.PI),.64,.10*(1-k/9),colors[(ink+k)%6],sparkTime+k);
        }
      }
      if(kind===gelato){
        iceCream(fx,t);
      }else if(kind===0){
        const pop=2.48, age=t-pop;
        if(t<pop){
          const u=t/pop, r=.14+1.04*(u**1.37)+.28*(u**8);
          const bob=reduce.matches?0:.045*Math.sin(now*3);
          const cy=y+.26*u+bob, cx=x+.08*Math.sin(t*4)+bob;
          shape(ball,[cx,cy,z],[r,r*1.09,r],colors[ink]);
          bead(cx,cy-r*1.07,z,.13*r,.093*r,.096*r,colors[ink]);
          for(let k=0;k<11;k++)bead(cx+.058*Math.sin(t*3+k*.64),cy-r*1.09-k*.072,z,.018,.048,.018,'#efe5fc');
        }else{
          if(!fx.announced){
            fx.announced=true;
            audio.play('pop');
            byId('magicStatus').textContent='Sorpresa! '+fx.reveal+'!';
          }
          trail(x,y+.24,z+1,age,ink,27);
          const grow=Math.min(1,age*3)*scale;
          reveal(fx,x,y+.28+.28*Math.sin(age*3),z,grow,age);
          if(age<1)for(let k=0;k<8;k++)bead(x+Math.cos(k)*age*2,y+Math.sin(k)*age*1.5,z,.072*(1-age),.19*(1-age),.047*(1-age),colors[(ink+k)%6]);
        }
      }else if(kind===1){
        const r=Math.min(1,t*1.7)*scale;
        planet(x,y,z,.55*r,colors[ink],t);
        for(let k=0;k<[0,2,5][step];k++){
          const a=t*(1.1+k*.11)+k*tau/5;
          duck(x+1.26*r*Math.cos(a),y+.87*r*Math.sin(a),z+.81*Math.sin(a),r*.65,colors[(ink+k)%6]);
        }
        trail(x,y,z,t-3.6,ink);
      }else if(kind===2){
        const hatY=1.41;
        shape(brim,[x,hatY,z],[.74*scale,.095,.57*scale],'#56316f');
        shape(topHat,[x,hatY-.25,z],[.50*scale,.26,.45*scale],'#673c89');
        for(let j=0;j<3;j++){
          const phase=t-.34-j*.45;
          if(phase<=0)continue;
          const jump=Math.min(1,phase*1.8);
          if(phase<.66)bead(x+(j-1)*.52*jump,hatY+1.41*jump,z,.17,.23,.17,'#ffe8ab');
          else{
            trail(x+(j-1)*.67,hatY+1.2,z,phase-.66,ink+j,9);
            mini(surpriseCostumes[(j+ink)%7],x+(j-1)*.88,hatY+.27+.16*Math.sin(phase*6),z+(j%2)*.17,.29*scale,phase*2);
          }
        }
      }else if(kind===3){
        octopus(x,y+.12*Math.sin(t*4),z,Math.min(1,t*3)*scale,t);
        for(let k=0;k<[0,4,10][step];k++){
          const a=seed+k*tau/10+t*1.5, r=1.83-.80*((t+k*.139)%1);
          sparkle(x+r*Math.cos(a),y+r*.83*Math.sin(a),z,.12*scale,colors[k%6],a);
        }
      }else if(kind===4){
        const lift=.86*Math.sin(Math.min(1,Math.max(0,t-1.46)/2.3)*Math.PI);
        cake(x+.38*Math.sin(t*3.1),y-.71+lift*1.7,z,Math.min(1,t*3)*scale,t>1.46);
        for(let k=0;k<(step===2?17:0);k++){
          const age=(t+k*.043)%1, a=k*2.4;
          sparkle(x+.37*Math.sin(t*3.1)+age*Math.cos(a),y-1+lift*1.7-age*.93,z,.10*(1-age)*scale,colors[k%6],a);
        }
      }else if(kind===5){
        for(let k=0;k<5;k++){
          const a=(step===0?0:t*1.4)+k*tau/5, r=Math.min(1,t*2);
          const bx=x+1.31*r*Math.cos(a),by=y+1.12*r*Math.sin(a);
          if(k%2===0)planet(bx,by,z+.55*Math.sin(a),.22*scale,colors[(k+ink)%6],a);
          else duck(bx,by,z+.55*Math.sin(a),.75*scale,colors[(k+ink)%6]);
        }
        if(step===2)mini(1,x,y-.54,z,.32*scale,t*2.2);
        trail(x,y,z,t-3.9,ink);
      }else if(kind===6){
        const wobble=.07*Math.sin(t*16);
        const c=Math.cos(.43+wobble),s=Math.sin(.43+wobble);
        shape(surface([[-1,.26],[-.58,.29],[.3,.46],[.82,.76],[1,1],[.86,.90],[.66,.72],[.34,.4]]),
          [x-.75,y-.37,z],[.40*scale,.62*scale,.38*scale],'#efad50',[[c,-s,0],[s,c,0],[0,0,1]]);
        for(let k=0;k<[0,2,7][step];k++){
          const a=t*.95-k*.16;
          if(a<0||a>2.7)continue;
          planet(x-.47+a*.73,y+.24+.67*Math.sin(a*1.29),z+.26*Math.sin(a*2),(.14+.06*k)*scale,colors[(k+ink)%6],t);
        }
      }else if(kind===7){
        const open=Math.min(1,t*2)*scale;
        for(let j=0;j<3;j++){
          for(let k=0;k<24;k++){
            const a=k*tau/24;
            const r=1.05-j*.23;
            sparkle(x+r*open*Math.cos(a+t*.35),y+r*open*1.32*Math.sin(a+t*.35),z-j*.28,.104*scale,colors[(j*2+ink+k%2)%6],a);
          }
        }
        if(step===2)mini(4,x+.65*Math.sin(t),y-.60,z+Math.min(1.38,(t-.62)*.56),.35*open,t*2.1);
      }else{
        for(let k=0;k<7;k++)bead(x+(k-3)*.27,3.8+.13*Math.cos(k),z,.38*scale,.24*scale,.32*scale,k%2?'#ddd3f6':'#f3d9f5');
        for(let k=0;k<[0,7,18][step];k++){
          const a=(t*.66+k*.137)%1;
          const bx=x+1.24*Math.sin(k*2.26),by=3.63-a*2.7;
          if(k%5===0)duck(bx,by,z,.50*scale,colors[(k+ink)%6]);
          else sparkle(bx,by,z,.12*scale,colors[(k+ink)%6],a*5);
        }
      }
    }
    if(pose.sleep!==undefined && pose.sleep>.57){
      for(let i=0;i<3;i++){
        const phase=reduce.matches?i*.19:(pose.sleep*.51+i*.31)%1;
        const x=-1.98+phase*.70,y=2.89+phase*.66,r=.084+phase*.092;
        const depth=.56;
        const diagonal=Math.PI/4;
        const zBasis=[[Math.cos(diagonal),-Math.sin(diagonal),0],[Math.sin(diagonal),Math.cos(diagonal),0],[0,0,1]];
        const ink=colors[(i+2)%colors.length];
        for(const side of [-1,1])shape(pill,[x,y+side*r,depth],[r,.019,.032],ink);
        shape(pill,[x,y,depth],[.019,r*1.41,.032],ink,zBasis);
      }
    }
    if(!spell && !dropped && !reduce.matches && pose.sleep===undefined){
      for(let i=0;i<5;i++){
        const a=now*.66+i*tau/5;
        sparkle(1.08+Math.cos(a)*1.04,2.50+Math.sin(a)*.67,.14,.08,colors[i],a);
      }
    }
    return items;
  }
  return {scene};
};
