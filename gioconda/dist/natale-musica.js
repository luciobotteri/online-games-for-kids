function christmasMusic(button){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio){button.hidden=true;return}
  // Melodies arranged for a quiet bell and a low, soft accompaniment.
  const songs=[
    [[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],
     [65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[67,1],[67,1],[65,1],[62,1],[60,4]],
    [[67,1],[72,1],[72,.5],[74,.5],[72,.5],[71,.5],[69,1],[69,1],[69,1],
     [74,1],[74,.5],[76,.5],[74,.5],[72,.5],[71,1],[67,1],[67,1],
     [76,1],[76,.5],[77,.5],[76,.5],[74,.5],[72,1],[69,1],[67,.5],[67,.5],[69,1],[74,1],[71,1],[72,3]]
  ];
  let audio,bus,timer=0,enabled=true,song=0,index=0,next=0;
  try{enabled=localStorage.getItem('gioconda.natale.music')!=='off'}catch{}
  function paint(){
    button.setAttribute('aria-pressed',String(enabled));
    button.textContent=enabled?'♫ Musica':'♫ Spenta';
  }
  function note(midi,at,life,level,voice){
    const tone=audio.createOscillator(), envelope=audio.createGain();
    tone.type=voice;tone.frequency.value=440*2**((midi-69)/12);
    envelope.gain.setValueAtTime(.0001,at);
    envelope.gain.exponentialRampToValueAtTime(level,at+.018);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+life);
    tone.connect(envelope);envelope.connect(bus);tone.start(at);tone.stop(at+life+.01);
  }
  function schedule(){
    if(!enabled||document.hidden||audio.state!=='running')return;
    if(next<audio.currentTime)next=audio.currentTime+.04;
    while(next<audio.currentTime+.28){
      const [midi,duration]=songs[song][index];
      note(midi,next,.37*duration+.07,.078,'sine');
      note(midi+12,next,.17,.015,'sine');
      if(index%4===0)note(index%8===0?48:55,next,.95,.036,'triangle');
      next+=.326*duration;
      index++;
      if(index===songs[song].length){index=0;song=(song+1)%songs.length;next+=1.02}
    }
  }
  function start(){
    if(!enabled)return;
    try{
      if(!audio){audio=new Audio();bus=audio.createGain();bus.connect(audio.destination)}
      bus.gain.setTargetAtTime(.63,audio.currentTime,.065);
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      if(!timer)timer=setInterval(schedule,100);
    }catch{}
  }
  function stop(){
    clearInterval(timer);timer=0;
    if(audio&&bus)bus.gain.setTargetAtTime(0,audio.currentTime,.05);
  }
  button.addEventListener('click',()=>{
    enabled=!enabled;
    if(enabled)start();else stop();
    try{localStorage.setItem('gioconda.natale.music',enabled?'on':'off')}catch{}
    paint();
  });
  document.addEventListener('pointerdown',event=>{if(!button.contains(event.target)&&(!timer||audio.state==='suspended'))start()});
  document.addEventListener('keydown',event=>{if(!button.contains(event.target)&&(!timer||audio.state==='suspended'))start()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(audio)start()});
  paint();
}
