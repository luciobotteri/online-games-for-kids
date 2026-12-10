// A small orthographic renderer for a single articulated toy. Geometry stays in
// model space; yaw, pitch, lighting and depth ordering are applied every frame.
(() => {
  const byId = id => document.getElementById(id);
  const canvas = byId('toyCanvas');
  const magic = window.createMagicStage;
  const gl = canvas.getContext('webgl', {alpha:true, antialias:true, premultipliedAlpha:false});
  const ctx = gl ? null : canvas.getContext('2d');
  if (!gl && !ctx) { if(magic)byId('magicError').hidden=false; return; }
  const tau = 2 * Math.PI;
  const unit = a => { const length = Math.hypot(...a) || 1; return a.map(x => x / length); };
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const difference = (a,b) => a.map((v,i)=>v-b[i]);
  const meshCache = new Map();
  function surface(profile, sides=32) {
    const key = sides + ':' + profile.join('/');
    if(meshCache.has(key)) return meshCache.get(key);
    const points=[], faces=[];
    for(const [height,radius] of profile){
      for(let j=0;j<sides;j++){
        const angle=tau*j/sides;
        points.push([radius*Math.cos(angle),height,radius*Math.sin(angle)]);
      }
    }
    for(let i=0;i<profile.length-1;i++){
      for(let j=0;j<sides;j++){
        const a=i*sides+j,b=i*sides+(j+1)%sides;
        faces.push([a,a+sides,b+sides,b]);
      }
    }
    const mesh={points,faces};meshCache.set(key,mesh);return mesh;
  }
  const ball=surface(Array.from({length:19},(_,i)=>[-Math.cos(i*Math.PI/18),Math.sin(i*Math.PI/18)]));
  const pill=surface([[-1,.02],[-.93,.7],[-.77,1],[.77,1],[.93,.7],[1,.02]],24);
  const torso=surface([[-1,.02],[-.96,.79],[-.67,.88],[.55,1],[.84,.96],[1,.57],[1,.01]]);
  // Offset each ring to give the felt hat a folded, asymmetric tip.
  const feltBase=surface([[-1,.015],[-.98,1],[-.82,.94],[-.48,.78],[-.08,.61],[.32,.44],[.64,.29],[.85,.16],[1,.018]]);
  const feltHat={faces:feltBase.faces,points:feltBase.points.map(([x,y,z])=>{
    const bend=(y+1)/2;
    return [x+.61*bend**3,y-.20*bend**4,z-.14*bend**2];
  })};
  const starBase=surface([[-1,.1],[-.34,1],[.40,1],[1,.10]],10);
  const star={faces:starBase.faces,points:starBase.points.map(([x,y,z],i)=>{
    const radius=i%2===0?1:.48;
    return [z*radius,x*radius,y];
  })};
  // The leather follows the face. Two annular patches share a centre seam
  // and leave almond-shaped openings through which the real eyes are visible.
  function leatherMask(){
    const points=[], faces=[], sectors=48, rings=6;
    for(const side of [-1,1]){
      const offset=points.length;
      for(let ring=0;ring<=rings;ring++){
        const t=ring/rings;
        for(let i=0;i<sectors;i++){
          const a=tau*i/sectors, c=Math.cos(a), v=Math.sin(a);
          const edge=Math.max(Math.abs(c),Math.abs(v));
          const ex=c<0?.32+.32*c/edge:.32+.34*c;
          const span=v>0?.31+.065*Math.sin(ex*5):.065+.14*Math.sin(ex*4.8);
          const ey=.07+span*v/(c<0?edge:1);
          const x=(.237+.111*c)*(1-t)+ex*t;
          const y=(.067+.056*v+.022*c)*(1-t)+ey*t;
          const z=.575*Math.sqrt(Math.max(.02,1-(x/.69)**2-(y/.72)**2))
                 +.039+.090*Math.exp(-((y-.19-.04*Math.sin(x*9))**2)/.004)*Math.sin(Math.PI*x/.68);
          points.push([side*x,y,z]);
        }
      }
      for(let r=0;r<rings;r++)for(let i=0;i<sectors;i++){
        const a=offset+r*sectors+i,b=offset+r*sectors+(i+1)%sectors;
        const quad=[a,a+sectors,b+sectors,b];faces.push(side===1?quad:quad.reverse());
      }
    }
    return {points,faces};
  }
  const leather=leatherMask();
  const noseBase=surface([[-.31,.012],[-.275,.058],[-.21,.085],[-.13,.098],[-.04,.101],[.07,.091],[.17,.071],[.235,.028],[.25,.006]]);
  const hookedNose={faces:noseBase.faces,points:noseBase.points.map(([x,y,z])=>
    [x,y,.57+.31*Math.exp(-((y+.20)**2)/.047)+z*.94])};
  function cloth(profile,fold,bend){
    const base=surface(profile,48);
    return {faces:base.faces,points:base.points.map(([x,y,z])=>{
      const a=Math.atan2(z,x),g=1+fold*Math.cos(9*a+.7*y);
      return [x*g+bend*((y+1)/2)**2,y,z*g];
    })};
  }
  const blouse=cloth([[-1,.02],[-.98,.97],[-.83,1],[-.39,.90],[.06,.86],[.48,.88],[.76,.94],[.92,.88],[1,.55]],.095,0);
  const linenLeg=cloth([[-1,.02],[-.95,.62],[-.91,.73],[-.77,.82],[-.64,.76],[-.45,.90],[-.25,.84],[0,1],[.22,.95],[.42,.99],[.71,.89],[.91,.77],[1,.49]],.09,-.032);
  const hood=cloth([[-1,.03],[-.96,.79],[-.85,1],[-.48,.98],[.02,.92],[.43,.81],[.77,.66],[.94,.39],[1,.02]],.058,-.12);
  const linenSleeve=cloth([[-1,.64],[-.94,.82],[-.67,1],[-.26,.89],[.1,1],[.41,.84],[.75,.90],[1,.60]],.10,0);
  const coppolone=cloth([[-1,.05],[-.98,.96],[-.85,1],[-.5,.92],[0,.66],[.45,.43],[.72,.35],[.91,.25],[1,.07]],.04,.37);
  const RGB=new Map();
  function rgb(hex){
    if(!RGB.has(hex)){const n=parseInt(hex.slice(1),16);RGB.set(hex,[n>>16,n>>8&255,n&255]);}
    return RGB.get(hex);
  }
  const initialYaw=0, initialPitch=0;
  let yaw=initialYaw,pitch=initialPitch,cap=0,active=false,frame=0,last=-Infinity;
  const parts={face:0,body:0,legs:0,feet:0,lens:0};
  const costumeKey='gioconda.cosplayCostume';
  const partNames=Object.keys(parts);
  let preset=0;
  function applyCostume(costume){
    if(!costume || !partNames.every(name=>Number.isInteger(costume[name])&&costume[name]>=0&&costume[name]<=10)
      || !Number.isInteger(costume.cap)||costume.cap<0||costume.cap>11)return false;
    for(const name of partNames)parts[name]=costume[name];
    cap=costume.cap;
    preset=Number.isInteger(costume.preset)&&costume.preset>=0&&costume.preset<=10?costume.preset:'';
    return true;
  }
  try{applyCostume(JSON.parse(localStorage.getItem(costumeKey)))}catch{}
  function rememberCostume(){
    const costume={...parts,cap,preset};
    try{localStorage.setItem(costumeKey,JSON.stringify(costume))}catch{}
    if(window.parent && window.parent!==window)window.parent.postMessage({type:'gioconda:costume',costume},'*');
  }
  let clock=0,prevTime=null,nextGesture=5,gesture=null;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  function act(kind,duration=2.8){gesture={kind,start:clock,duration};nextGesture=clock+7;}
  function character(parts,cap,wizardPose=null){
    const items=[];
    const isWizard=wizardPose!==null;
    const up=[0,1,0],right=[1,0,0],forward=[0,0,1];
    function shape(mesh,p,size,color,basis=[right,up,forward]){items.push({mesh,p,size,color,basis});}
    function egg(x,y,z,w,h,d,color){shape(ball,[x,y,z],[w,h,d],color);}
    function link(a,b,r,color,mesh=pill){
      const axis=unit(difference(b,a));
      const x=unit(cross(axis,Math.abs(axis[2])>.94?up:forward));
      shape(mesh,a.map((v,i)=>(v+b[i])/2),[r,Math.hypot(...difference(b,a))/2+r*.32,r],color,[x,axis,cross(x,axis)]);
    }
    const metal='#91b6bf', bone='#f6e8c8', dark='#343541', red='#d74743', cream='#fff1db';
    const palette=['#428f90',metal,'#4d9b66',dark,'#9474bd','#c97643','#667381',red,cream,'#ebac49','#e5e6db'];
    const suit=parts.body,leg=parts.legs,foot=parts.feet,face=parts.face,lens=parts.lens;
    const skin=['#ce8964',metal,'#78ae65',bone,'#9ccf94','#d78552','#8c96a0','#ad795b','#c98e69','#9b6449','#dca986'][face];
    const hair='#502f37',coat=suit===8?'#dacaac':palette[suit],gold='#ffd163',boot=foot===8?'#231d24':foot?palette[foot]:'#ac6145';
    const accents=['#e7a74f','#406878','#d8c874',bone,'#b3eacf',cream,'#ded1bc','#eed667',cream,'#499aa0','#ed8545'];
    const colors=['#d34a46','#497bab','#399e7d','#efbc44'];
    const tip=surface([[-1,.01],[-.98,1],[-.6,.88],[.6,.30],[1,.015]]);
    const box=surface([[-1,.02],[-.96,.89],[-.82,1],[.82,1],[.96,.89],[1,.02]],8);
    function spike(x,y,z,w,h,d,color){shape(tip,[x,y,z],[w,h,d],color)}
    function patch(x,y,z,w,h,color){shape(box,[x,y,z],[w,h,.035],color);}
    function diamond(x,y,z,w,h,color){
      const k=.7071;
      shape(box,[x,y,z],[w,h,.036],color,[[k,k,0],[-k,k,0],forward]);
    }
    const breathe=reduce.matches?0:.025*Math.sin(clock*2.7);
    const t=gesture?(clock-gesture.start)/gesture.duration:1;
    const blend=t<1?Math.min(1,t*5,(1-t)*5):0;
    for(const side of [-1,1]){
      const x=side*.37;
      const paw=foot===2||foot===5||foot===6;
      egg(x,.25,.13,paw?.32:.33,.20,foot===9?.55:.47,boot);
      if(foot===1||foot===10)shape(box,[x,.28,.15],[.34,.19,.46],boot);
      if(foot===3){for(let j=-1;j<=1;j++)egg(x+j*.13,.19,.47,.073,.065,.13,bone)}
      else if(paw){for(let j=-1;j<=1;j++)egg(x+j*.15,.20,.43,.089,.092,.14,foot===2?'#f2df99':accents[foot])}
      else{
        egg(x,.12,.13,.34,.075,foot===9?.55:.48,foot===8?'#141218':'#493e51');
        egg(x,.43,0,.26,foot===7?.23:.14,.27,boot);
        egg(x,foot===7?.60:.53,0,.27,.047,.285,foot===8?boot:accents[foot]);
        if(foot===9||foot===4)egg(x,.29,.60,.09,.10,.10,gold);
        if(foot===8)egg(x,.29,.26,.23,.088,.26,'#2b2426');
      }
      const pantsColor=leg===0?'#575d8d':palette[leg];
      if(leg!==8)link([x,.40,0],[side*.31,.99,0],leg===3?.15:.235,pantsColor);
      if(leg===1||leg===10||leg===7)egg(x,.71,.01,.254,.075,.255,accents[leg]);
      if(leg===2||leg===4)egg(x,.75,.19,.16,.17,.08,accents[leg]);
      if(leg===3)link([x,.49,.136],[side*.32,.95,.136],.057,bone);
      if(leg===5||leg===6)for(const h of [.65,.81])egg(x,h,0,.24,.046,.24,leg===5?'#814d38':'#4a505b');
      if(leg===8)shape(linenLeg,[x,.76,0],[.32,.32,.31],'#d3c4a8');
      if(leg===9)for(let k=0;k<3;k++)diamond(x,.58+.15*k,.20,.085,.085,colors[(k+(side+1))%4]);
    }
    egg(0,1.03,0,.63,.36,.42,leg?palette[leg]:'#565782');
    const upperStart=items.length;
    const drop=wizardPose?.drop;
    const crouch=drop?.reach||0;
    function wand(start,angle,depth=.16){
      const offset=[.51*Math.cos(angle),.51*Math.sin(angle),depth];
      const tip=start.map((v,i)=>v+offset[i]);
      link(start,tip,.037,'#a9653d');
      shape(star,tip,[.14,.14,.075],gold);
    }
    if(suit===8)shape(blouse,[0,1.48+breathe,0],[.76,.82,.50],'#dacaac');
    else shape(torso,[0,1.66+breathe,0],[.67,.65,.45],coat);
    if(suit===0){
    egg(0,1.19,0,.63,.08,.438,'#2e6766');
    egg(0,1.19,.43,.13,.092,.032,gold);
    egg(0,1.19,.458,.069,.046,.014,'#785744');
    for (const side of [-1,1]) {
      link([side*.32,2.18+breathe,.23],[side*.12,1.93+breathe,.414],.065,'#f5cb88');
      egg(side*.26,1.68+breathe,.411,.13,.088,.035,'#30696e');
      egg(side*.26,1.72+breathe,.439,.018,.018,.012,gold);
    }
    // Rolled neckerchief, knot and two fabric ends set forward of the jacket.
    egg(0,2.19+breathe,.01,.43,.105,.36,'#df8750');
    link([.10,2.17+breathe,.32],[.27,1.94+breathe,.452],.074,'#de8551');
    link([.09,2.17+breathe,.34],[.033,1.88+breathe,.461],.071,'#efaa66');
    egg(.10,2.16+breathe,.36,.115,.09,.078,'#f1ae69');
    for(const h of [1.50,1.73])egg(0,h+breathe,.454,.027,.027,.016,gold);
    }else{
      const by=1.68+breathe;
      if(suit===1||suit===10){
        patch(0,by,.44,.28,.21,'#385468');patch(-.035,by+.055,.485,.18,.075,'#91e0dc');
        for(let k=0;k<3;k++)egg(-.12+k*.12,by-.11,.483,.033,.032,.024,colors[k]);
        shape(box,[0,by,-.43],[.38,.36,.21],suit===1?'#456977':'#ddd6c9');
      }
      if(suit===2){
        egg(0,by,.34,.29,.43,.15,'#dec87e');
        for(const s of [-1,1]){
          shape(tip,[s*.78,by+.17,-.37],[.41,.52,.13],'#388367',[[.82,-s*.57,0],[s*.57,.82,0],forward]);
        }
      }
      if(suit===3){
        link([0,by-.35,.42],[0,by+.37,.42],.047,bone);
        for(const s of [-1,1])for(let k=0;k<4;k++)link([s*.07,by+.26-.14*k,.45],[s*(.41-.035*k),by+.30-.14*k,.35],.045,bone);
      }
      if(suit===4){egg(0,by+.30,0,.60,.078,.44,'#afe7cf');shape(star,[0,by,.46],[.17,.17,.04],'#d2ffc4')}
      if(suit===5||suit===6){
        egg(0,by+.07,.37,.31,.39,.118,cream);
        const s=suit===5?1:-1;link([0,by-.35,-.28],[s*.45,by-.15,-.88],.18,coat);
        link([s*.45,by-.15,-.88],[s*.52,by+.03,-.94],.14,accents[suit]);
      }
      if(suit===7){for(const h of [1.32,1.48])egg(0,h+breathe,0,.65,.049,.46,'#f3d961');link([0,by-.28,.46],[0,by+.41,.42],.023,dark)}
      if(suit===8){
        // Linen gathers fall from a wide neckline over the red undershirt.
        egg(0,2.245+breathe,.04,.46,.123,.382,'#b73f36');
        egg(0,2.158+breathe,.33,.278,.141,.116,'#b73f36');
        for(const side of [-1,1]){
          link([side*.30,2.24+breathe,.26],[side*.11,1.92+breathe,.42],.060,'#ecdbbc');
          link([side*.52,1.90+breathe,.33],[side*.54,1.06+breathe,.40],.042,'#d7c6a9');
        }
      }
      if(suit===9){for(let row=0;row<3;row++)for(let col=-1;col<=1;col++)diamond(col*.27,by-.29+row*.27,.44-Math.abs(col)*.045,.128,.128,colors[(row+col+4)%4]);egg(0,by-.40,0,.65,.06,.45,dark)}
    }
    for(const side of [-1,1]){
      const a=[side*.57,2.03+breathe,0];
      let elbow=[side*.80,1.70+breathe,.01],hand=[side*.86,1.33+breathe,.13];
      if(side===1&&blend&&(!magic||isWizard)){
        const wave=gesture.kind!=='scratch',wiggle=Math.sin(t*tau*(wave?3:4));
        const e=wave?[1.00,2.13,.14]:[.86,1.99,.29];
        const h=wave?[1.12+.17*wiggle,2.57,.20]:[.15+.04*wiggle,2.45+.03*wiggle,.56];
        elbow=elbow.map((v,i)=>v+(e[i]-v)*blend);hand=hand.map((v,i)=>v+(h[i]-v)*blend);
      }
      if(drop&&side===1){
        const lift=Math.max(0,1-Math.abs(drop.age-.36)/.36);
        hand=[hand[0]+.31*crouch,hand[1]+.20*lift-.58*crouch,hand[2]+.32*crouch];
        elbow=[elbow[0]+.15*crouch,elbow[1]-.23*crouch,elbow[2]+.11*crouch];
      }
      if(suit===8){
        link(a,elbow,.258,coat,linenSleeve);link(elbow,hand,.244,coat,linenSleeve);
        egg(...hand,.162,.148,.148,'#b73f36');
      }else{
        link(a,elbow,.206,coat);link(elbow,hand,suit===3?.085:.155,accents[suit]);
      }
      if(isWizard&&side===1){
        if(!drop){
          const lift=.75*blend;
          link(hand,[hand[0]+.43,hand[1]+.27+lift,hand[2]+.16],.037,'#a9653d');
          shape(star,[hand[0]+.46,hand[1]+.32+lift,hand[2]+.16],[.14,.14,.075],gold);
        }else if(drop.age<.21||drop.age>=1.73){
          const angle=drop.age<.21?.56:.56*(1-crouch);
          wand(hand,angle,.16*(1-crouch));
        }
      }
      egg(...hand,.154,.178,.139,skin);egg(hand[0]-side*.10,hand[1]+.025,hand[2]+.075,.079,.10,.079,skin);
    }
    const headStart=items.length;
    const y=2.86+breathe;
    egg(0,y-.61,0,.23,.20,.21,skin);
    const human=face===0||face>=7;
    if(face===1)shape(box,[0,y,0],[.69,.62,.56],metal);
    else egg(0,y,0,face===4?.76:.68,face===4?.76:.70,.57,skin);
    if(face===8){shape(leather,[0,y,0],[1,1,1],'#201b1a');shape(hookedNose,[0,y,0],[1,1,1],'#241d1c')}
    if(human)egg(0,y+.19,-.12,.695,.57,.53,face===8?'#493124':hair);
    for(const s of [-1,1]){
      if(face===2||face===5||face===6){spike(s*.46,y+.58,0,.19,.28,.17,face===2?'#ebd995':skin);if(face!==2)spike(s*.46,y+.64,.10,.101,.16,.07,'#e1aca0')}
      if(face===4){link([s*.34,y+.52,0],[s*.45,y+.85,-.06],.043,skin);egg(s*.45,y+.85,-.06,.092,.092,.092,'#a063ab')}
      const wink=s===1&&wizardPose?.expression==='wink'&&wizardPose.amount>.3;
      const openness=wink?0:1-(wizardPose?.blink||0);
      if(face===1){
        egg(s*.67,y,0,.105,.17,.155,'#48707f');
        egg(s*.24,y+.05,.54,.128,.095,.044,'#273b50');
        egg(s*.24,y+.05,.58,.092,.057*Math.max(.13,openness),.032,'#97fff0');
      }
      else if(face===3||face===4){
        egg(s*.25,y+.065,.507,face===4?.163:.135,(face===4?.16:.139)*Math.max(.13,openness),.072,'#333446');
        if(openness>.23)egg(s*.25-.033,y+.065+.047*openness,.568,.032,.036*openness,.016,'#e8f4e5');
      }
      else{
        if(face===9)egg(s*.26,y+.072,.48,.274,.184,.128,face===8?'#332b30':'#6c4137');
        const z=face===8?.515:face===9?.609:.533;
        const eye=face===8?.65:1;
        if(openness<.13){
          const lid=y+.053, center=s*.25;
          link([center-.09,lid,z+.031],[center,lid+.020,z+.050],.017,'#4e2d36');
          link([center,lid+.020,z+.050],[center+.09,lid,z+.034],.017,'#4e2d36');
        }else{
          egg(s*.25,y+.045,z,.124*eye,.136*eye*openness,.045,'#fff2dd');
          egg(s*.25,y+.04,z+.038,.073*eye,.093*eye*openness,.028,'#352f36');
          egg(s*.25-.018,y+.045+.031*openness,z+.06,.02*eye,.025*eye*openness,.013,'#fff9eb');
        }
      }
    }
    if(face===2||face===5||face===6){
      egg(0,y-.15,.54,.28,.17,face===2?.29:.20,face===2?skin:cream);
      if(face===2)for(const s of [-1,1])egg(s*.11,y-.09,.79,.035,.025,.027,dark);
      else egg(0,y-.083,.726,.094,.058,.041,dark);
      if(face===6)for(const s of [-1,1])for(const k of [-1,1])link([s*.22,y-.15,.67],[s*.54,y-.15+k*.053,.55],.012,dark);
      if(face===2)for(const s of [-1,1])egg(s*.15,y-.24,.746,.032,.048,.030,cream);
    }else if(face===3){egg(0,y-.12,.559,.065,.075,.025,dark);for(let j=-2;j<=2;j++)egg(j*.084,y-.29,.495,.04,.074,.035,bone)}
    else if(face===1){for(let j=-2;j<=2;j++)patch(j*.071,y-.23,.546,.019,.042,'#435364')}
    else{
      if(face===9)egg(0,y+.11,.51,.22,.105,.113,face===8?'#332b30':'#6c4137');
      if(face!==8)egg(0,y-.095,.556,.112,.104,.101,skin);
      const grin=wizardPose?.amount||0;
      const lip=.115+.055*grin;
      if(wizardPose?.expression==='surprise'&&grin>.15){
        egg(0,y-.244,.538,.054+.036*grin,.060+.048*grin,.025,'#59303b');
      }else{
        link([-lip,y-.215+.037*grin,.527],[0,y-.252,.536],.014,'#79463e');
        link([0,y-.252,.536],[lip,y-.215+.037*grin,.527],.014,'#79463e');
        if(grin>.05){
          egg(0,y-.233,.541,.145*grin,.054*grin,.019,'#633440');
          if(wizardPose.expression==='tongue'){
            egg(0,y-.267-.043*grin,.567,.065*grin,.086*grin,.035,'#ed7895');
          }else{
            egg(0,y-.214,.56,.117*grin,.015*grin,.012,'#fff0d5');
          }
        }
      }
    }
    if(human&&cap!==1&&face!==8)for(let i=0;i<6;i++)egg((i-2.5)*.167,y+.38+.065*Math.sin(i*.86),.332,.148,.177,.155,hair);
    if(lens){
      const frames=['',dark,'#c7e2e4','#59be8f',bone,'#b47ccd','#e89d43','#c67a9a','#df6356',dark,'#e3b749'];
      const glass=['','#36576e','#77cbd0','#40745c','#8d86a4','#654a90','#936044','#715369','#485966','#74616d','#376c9c'][lens];
      for(const s of [-1,1]){
        const z=face===8||face===9?.69:.58;
        const x=s*.27,frame=frames[lens],single=lens===5&&s<0;
        if(!single){
          const mesh=lens===2||lens===7?box:lens===10?star:ball;
          shape(mesh,[x,y+.05,z],[.219,lens===8?.10:.16,.055],frame);
          shape(mesh,[x,y+.05,z+.042],[.169,lens===8?.071:.123,.035],glass);
          if(lens===3||lens===6)spike(x+s*.12,y+.19,z,.067,.078,.04,frame);
          link([s*.46,y+.08,z],[s*.65,y+.09,-.07],.029,frame);
        }
      }
      if(lens!==5)link([-.093,y+.085,.62],[.093,y+.085,.62],.026,frames[lens]);
    }
    if(cap===0){
      egg(0,y+.47,0,.92,.089,.77,'#493878');
      shape(feltHat,[0,y+.89,-.035],[.63,.49,.56],'#8360b9');
      egg(0,y+.57,-.012,.56,.07,.51,'#f1ac4a');
      egg(.38,y+1.28,-.11,.058,.058,.058,gold);
      shape(star,[-.14,y+.83,.30],[.10,.10,.040],gold);
    }else if(cap===1){
      // Revolve the shell around the forward axis, leaving a genuine face opening.
      const forwardBasis=[right,forward,[0,-1,0]];
      const shell=surface([[-.84,.01],[-.81,.27],[-.73,.51],[-.58,.72],[-.38,.88],[-.13,.97],[.12,1],[.31,.96],[.44,.90],[.49,.86],[.48,.81],[.42,.80]]);
      shape(shell,[0,y+.04,0],[.86,.94,.87],'#ede7d4',forwardBasis);
      const seal=surface([[-1,.93],[-.80,.987],[-.30,1],[.45,.99],[.90,.96],[1,.925],[.8,.90],[-1,.91]]);
      shape(seal,[0,y+.04,.443],[.744,.044,.749],'#294b5b',forwardBasis);
      for(const s of [-1,1]){
        egg(s*.829,y+.07,-.04,.102,.247,.233,'#325c6c');
        egg(s*.898,y+.07,-.04,.073,.182,.177,'#e6a14e');
        egg(s*.951,y+.07,-.04,.032,.104,.10,'#fff0c7');
      }
      egg(0,y-.60,-.04,.60,.115,.48,'#406473');
    }else if(cap>=3){
      const h=y+.48;
      if(cap===3){
        shape(box,[0,h,0],[.65,.21,.53],metal);
        link([0,h+.16,0],[0,h+.47,0],.035,dark);egg(0,h+.50,0,.105,.105,.105,'#ff815e');
      }
      if(cap===4||cap===7||cap===8){
        const color=cap===4?'#4c925d':cap===7?'#d57f45':'#657481';
        egg(0,h-.05,0,.70,.34,.57,color);
        for(const s of [-1,1])spike(s*.46,h+.26,0,.18,.30,.15,cap===4?'#edcb84':color);
        if(cap===4)for(let k=0;k<3;k++)spike(0,h+.17,-.18*k,.105,.17,.10,'#ed9354');
        else for(const s of [-1,1])spike(s*.46,h+.30,.085,.09,.16,.08,'#f4b998');
      }
      if(cap===5){egg(0,h,0,.69,.38,.55,bone);for(const s of [-1,1])egg(s*.23,h+.045,.51,.118,.10,.045,dark);for(let j=-2;j<=2;j++)egg(j*.092,h-.16,.50,.045,.089,.055,bone)}
      if(cap===6){egg(0,h,0,.81,.11,.68,metal);egg(0,h+.10,0,.48,.28,.43,'#92d3b3');for(let k=0;k<8;k++)egg(.72*Math.cos(k*tau/8),h,.57*Math.sin(k*tau/8),.049,.042,.049,'#fff0a0')}
      if(cap===9){egg(0,h,0,.84,.105,.71,red);egg(0,h+.04,-.04,.68,.39,.57,red);egg(0,h+.19,-.04,.109,.31,.51,'#df6852');shape(star,[0,h+.12,.51],[.114,.128,.045],gold)}
      if(cap===10){
        shape(hood,[0,h+.02,-.09],[.718,.325,.60],'#e8d8ae');
        link([-.50,h+.22,-.12],[-.73,h-.08,-.13],.141,'#e5d2a7',linenSleeve);
        link([-.73,h-.08,-.13],[-.78,h-.49,-.10],.112,'#d5c293',linenSleeve);
        link([-.78,h-.45,-.10],[-.71,h-.68,.025],.068,'#e8d8ae',linenSleeve);
      }
      if(cap===11){egg(0,h,0,.70,.10,.57,dark);for(const s of [-1,1]){const angle=s*.62;shape(feltHat,[s*.25,h+.14,0],[.29,.34,.35],s<0?red:'#458c83',[[Math.cos(angle),-Math.sin(angle),0],[Math.sin(angle),Math.cos(angle),0],forward]);egg(s*.47+.10,h+.41,0,.07,.07,.07,gold)}}
    }
    if(wizardPose?.nod){
      // Rotate the head, hat and facial features together around the neck.
      const pivot=y-.46, c=Math.cos(wizardPose.nod), s=Math.sin(wizardPose.nod);
      const nod=([x,y,z])=>[x,y*c-z*s,y*s+z*c];
      for(const item of items.slice(headStart)){
        const [x,h,z]=nod([item.p[0],item.p[1]-pivot,item.p[2]]);
        item.p=[x,h+pivot,z];
        item.basis=item.basis.map(nod);
      }
    }
    if(drop){
      for(const item of items.slice(upperStart))item.p[1]-=.55*crouch;
      if(drop.age>=.21&&drop.age<1.73){
        const fall=Math.min(1,(drop.age-.21)/.59);
        const bounceAge=Math.max(0,drop.age-.80);
        const bounce=.14*Math.exp(-10*bounceAge)*Math.abs(Math.sin(bounceAge*23));
        const start=[.86+.31*fall,1.43-1.23*fall**2+bounce,.13+.32*fall];
        wand(start,.56+fall*(2*Math.PI-.56),.16*(1-fall));
      }
    }
    return items;
  }
  function updateSelectors(){
    byId('preset3').value=String(preset);
    byId('cap').value=String(cap);
    for(const name of partNames)byId(name).value=String(parts[name]);
  }
  window.addEventListener?.('message',event=>{
    if(window.parent===window||event.source!==window.parent||event.data?.type!=='gioconda:costume')return;
    if(applyCostume(event.data.costume)&&!magic)updateSelectors();
  });
  const wizardCharacter=pose=>character(parts,cap,pose);
  const fx = magic ? magic({canvas, ball, star, pill, surface, character, wizardCharacter, act,
    time:()=>clock, byId, reduce}) : null;
  function scene(){return fx ? fx.scene() : character(parts,cap);}
  function viewScale(width,height){return fx?Math.min(width/8,height/5.05):Math.min(width/3.6,height/4.83);}
  function groundLine(height,scale){return fx?Math.min(height*.90,height*.53+scale*2.35):height*.925;}
  function drawLegacy(){
    const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;
    const ratio=Math.min(window.devicePixelRatio||1,1.5);
    const w=Math.round(width*ratio),h=Math.round(height*ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
    const scale=viewScale(width,height),cx=width/2,cy=groundLine(height,scale);
    ctx.fillStyle=fx?'transparent':'rgba(92,62,70,.15)';ctx.beginPath();ctx.ellipse(cx,cy,scale*.93,scale*.12,0,0,tau);ctx.fill();
    const cos=Math.cos(yaw),sin=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),polygons=[];
    for(const {mesh,p,size,color,basis} of scene()){
      const vertices=mesh.points.map(v=>{
        const local=v.map((value,i)=>value*size[i]);
        const [x,y,z]=p.map((origin,i)=>origin+basis[0][i]*local[0]+basis[1][i]*local[1]+basis[2][i]*local[2]);
        const depth=z*cos-x*sin;
        return [x*cos+z*sin,(y-2)*cp-depth*sp+2,depth*cp+(y-2)*sp];
      });
      const base=rgb(color);
      for(const face of mesh.faces){
        const corners=face.map(i=>vertices[i]);
        const normal=cross(difference(corners[1],corners[0]),difference(corners[3],corners[0]));
        if(normal[2]<=1e-10)continue;
        const n=unit(normal),light=.70+.30*Math.max(0,-.42*n[0]+.68*n[1]+.60*n[2]);
        polygons.push([corners.reduce((sum,v)=>sum+v[2],0)/4,corners,'rgb('+base.map(k=>Math.round(k*light)).join(',')+')']);
      }
    }
    polygons.sort((a,b)=>a[0]-b[0]);ctx.lineWidth=.48;ctx.lineJoin='round';
    for(const [,corners,fill] of polygons){
      ctx.beginPath();corners.forEach(([x,y],i)=>{if(i)ctx.lineTo(cx+x*scale,cy-y*scale);else ctx.moveTo(cx+x*scale,cy-y*scale)});
      ctx.closePath();ctx.fillStyle=fill;ctx.strokeStyle=fill;ctx.fill();ctx.stroke();
    }
  }
  function prepareRenderer() {
    const program=gl.createProgram();
    function attach(type,source){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
    }
    attach(gl.VERTEX_SHADER,`
      attribute vec3 position, normal;
      uniform mat3 model, normalModel, view;
      uniform vec3 center;
      uniform vec2 projection;
      uniform float ground;
      varying vec3 N;
      void main(){
        vec3 p=view*(center + model*position - vec3(0.,2.,0.));
        gl_Position=vec4(p.x*projection.x,(p.y+2.)*projection.y+ground,-p.z*.14,1.);
        N=view*normalModel*normal;
      }`);
    attach(gl.FRAGMENT_SHADER,`
      precision mediump float;
      uniform vec3 pigment;
      varying vec3 N;
      void main(){
        vec3 n=normalize(N), l=normalize(vec3(-.55,.8,1.0));
        float diffuse=max(0.,dot(n,l));
        float rim=pow(1.-max(0.,n.z),3.);
        float spec=pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),27.);
        vec3 color=pigment*(.69+.29*diffuse+.10*n.y)+vec3(.11,.085,.065)*spec
                   +vec3(.035,.045,.06)*rim;
        gl_FragColor=vec4(color,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc={};
    for(const name of ['model','normalModel','view','center','projection','ground','pigment'])loc[name]=gl.getUniformLocation(program,name);
    const pos=gl.getAttribLocation(program,'position'),nor=gl.getAttribLocation(program,'normal');
    gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(nor);
    gl.enable(gl.DEPTH_TEST);
    const buffers=new Map();
    function upload(mesh){
      if(buffers.has(mesh))return buffers.get(mesh);
      const normals=mesh.points.map(()=>[0,0,0]),indices=[];
      for(const [a,b,c,d] of mesh.faces){
        const normal=cross(difference(mesh.points[b],mesh.points[a]),difference(mesh.points[d],mesh.points[a]));
        for(const i of [a,b,c,d])for(let j=0;j<3;j++)normals[i][j]+=normal[j];
        indices.push(a,b,d,b,c,d);
      }
      const data=[];
      mesh.points.forEach((v,i)=>data.push(...v,...(Math.hypot(v[0],v[2])<1e-6?[0,Math.sign(v[1]),0]:unit(normals[i]))));
      const vertices=gl.createBuffer(),elements=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,vertices);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
      const result={vertices,elements,count:indices.length};buffers.set(mesh,result);return result;
    }
    return function render(){
      const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;
      const ratio=Math.min(window.devicePixelRatio||1,2);
      const w=Math.round(width*ratio),h=Math.round(height*ratio);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const sc=viewScale(width,height),c=Math.cos(yaw),s=Math.sin(yaw),v=Math.cos(pitch),u=Math.sin(pitch);
      gl.uniform2f(loc.projection,2*sc/width,2*sc/height);
      gl.uniform1f(loc.ground,1-2*groundLine(height,sc)/height);
      gl.uniformMatrix3fv(loc.view,false,[c,s*u,-s*v,0,v,u,s,-c*u,c*v]);
      for(const {mesh,p,size,color,basis} of scene()){
        const buffer=upload(mesh);
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer.vertices);
        gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(nor,3,gl.FLOAT,false,24,12);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer.elements);
        gl.uniform3fv(loc.center,p);gl.uniform3fv(loc.pigment,rgb(color).map(x=>x/255));
        gl.uniformMatrix3fv(loc.model,false,basis.flatMap((axis,i)=>axis.map(x=>x*size[i])));
        gl.uniformMatrix3fv(loc.normalModel,false,basis.flatMap((axis,i)=>axis.map(x=>x/size[i])));
        gl.drawElements(gl.TRIANGLES,buffer.count,gl.UNSIGNED_SHORT,0);
      }
    };
  }
  let draw=drawLegacy;
  if(gl){
    try{draw=prepareRenderer()}catch{if(fx)byId('magicError').hidden=false;return}
    if(!fx)canvas.classList.add('lit-toy');
    canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();mode(false);if(!fx)byId('choose3d').disabled=true;else byId('magicError').hidden=false});
    canvas.addEventListener('webglcontextrestored',()=>{draw=prepareRenderer();if(!fx)byId('choose3d').disabled=false;else{byId('magicError').hidden=true;mode(true)}});
  }
  function tick(time){
    if(!active||document.hidden)return;
    if(time-last>=(fx&&!gl?47:32)){
      if(prevTime!==null)clock+=Math.min(.1,(time-prevTime)/1000);
      prevTime=time;last=time;
      if(gesture&&clock-gesture.start>=gesture.duration)gesture=null;
      if(!fx && !reduce.matches && clock>=nextGesture)act(Math.random()<.5?'wave':'scratch');
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function mode(on){
    cancelAnimationFrame(frame);active=on;prevTime=null;
    if(!fx){
      byId('preview3d').hidden=!on;byId('flat').hidden=on;
      byId('choose3d').setAttribute('aria-pressed',String(on));byId('choose2d').setAttribute('aria-pressed',String(!on));
    }
    if(on)frame=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(frame);prevTime=null;
    if(active&&!document.hidden)frame=requestAnimationFrame(tick);
  });
  if(fx){mode(true);return;}
  byId('choose3d').onclick=()=>mode(true);byId('choose2d').onclick=()=>mode(false);
  byId('wave').onclick=()=>act('wave');byId('scratch').onclick=()=>act('scratch');
  const styles=['Esploratore','Robot','Drago','Scheletro','Alieno','Volpe','Gatto','Pompiere','Pulcinella','Arlecchino','Astronauta'];
  const hatForStyle=[0,3,4,5,6,7,8,9,10,11,1];
  const selectors=[
    ['preset3','Personaggio',styles],
    ['cap','Cappello',['Da mago','Casco spaziale','Nessuno','Antenna robot','Elmo di drago','Berretto teschio','Disco volante','Cappuccio volpe','Cappuccio gatto','Elmo da pompiere','Coppolone bianco','Berretto da Arlecchino']],
    ['lens','Occhiali',['Nessuno','Da sole','Visore robot','A punte','Color avorio','Monocolo alieno','A punta di volpe','Da gatto','Antifumo','Mascherina scura','A stella']],
    ['face','Testa',styles],['body','Busto',styles],['legs','Pantaloni',styles],['feet','Scarpe',styles]
  ];
  function choose(key,value){
    if(key==='preset3'){
      cap=hatForStyle[value];
      for(const part of Object.keys(parts))parts[part]=value;
      if([0,2,3,5,6,7,8,9].includes(value))parts.lens=0;
      preset=value;
    }else{
      if(key==='cap')cap=value;else parts[key]=value;
      preset='';
    }
    updateSelectors();
    rememberCostume();
  }
  for(const [key,label,names] of selectors){
    const select=byId(key);
    select.innerHTML=(key==='preset3'?'<option value="" disabled>Il tuo mix</option>':'')+names.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('');
    select.onchange=()=>choose(key,Number(select.value));
    for(const direction of [-1,1]){
      byId(key+(direction<0?'Prev':'Next')).onclick=()=>{
        const current=select.value===''?(direction<0?0:-1):Number(select.value);
        select.value=String((current+direction+names.length)%names.length);
        choose(key,Number(select.value));
      };
    }
  }
  updateSelectors();
  function turn(delta){yaw+=delta}
  byId('turnLeft').onclick=()=>turn(-Math.PI/6);byId('turnRight').onclick=()=>turn(Math.PI/6);
  const radians=Math.PI/180;
  function tilt(delta){pitch=Math.max(-20*radians,Math.min(45*radians,pitch+delta))}
  byId('centreView').onclick=()=>{yaw=initialYaw;pitch=initialPitch};
  canvas.onkeydown=e=>{
    const moves={ArrowLeft:()=>turn(-.20),ArrowRight:()=>turn(.20),ArrowUp:()=>tilt(.10),ArrowDown:()=>tilt(-.10),Home:()=>byId('centreView').onclick()};
    if(moves[e.key]){e.preventDefault();moves[e.key]()}
  };
  let drag=null;
  canvas.onpointerdown=e=>{if(drag||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;turn((e.clientX-drag.x)*.016);tilt((e.clientY-drag.y)*.006);drag.x=e.clientX;drag.y=e.clientY};
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(drag&&drag.id===e.pointerId)drag=null};
  byId('modes').hidden=false;mode(true);
})();
