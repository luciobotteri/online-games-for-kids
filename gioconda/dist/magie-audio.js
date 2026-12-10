window.createMagicAudio = (button) => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return {unlock(){}, play(){}};

  let context, output, noise;
  let muted = false;
  try { muted = localStorage.getItem('gioconda.magicMuted') === 'true'; } catch {}

  function showState(){
    button.hidden = false;
    button.setAttribute('aria-pressed', String(muted));
    button.textContent = muted ? '🔇' : '🔊';
  }

  function unlock(){
    if (muted) return;
    try {
      if (!context){
        context = new Audio();
        output = context.createGain();
        output.gain.value = .54;
        output.connect(context.destination);
        const length = Math.round(context.sampleRate * .24);
        noise = context.createBuffer(1,length,context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i=0;i<length;i++) samples[i] = Math.random()*2-1;
      }
      if (context.state === 'suspended') context.resume().catch(()=>{});
    } catch {}
  }

  function tone(start, length, pitch, endPitch=pitch, color='sine', volume=.12){
    const source=context.createOscillator(), envelope=context.createGain();
    source.type=color;
    source.frequency.setValueAtTime(pitch,start);
    source.frequency.exponentialRampToValueAtTime(endPitch,start+length);
    envelope.gain.setValueAtTime(.0001,start);
    envelope.gain.exponentialRampToValueAtTime(volume,start+.016);
    envelope.gain.exponentialRampToValueAtTime(.0001,start+length);
    source.connect(envelope);
    envelope.connect(output);
    source.start(start);
    source.stop(start+length+.01);
  }

  function puff(start, length, freq, kind, volume){
    const source=context.createBufferSource(), filter=context.createBiquadFilter(), envelope=context.createGain();
    source.buffer=noise;
    filter.type=kind;
    filter.frequency.value=freq;
    envelope.gain.setValueAtTime(.0001,start);
    envelope.gain.exponentialRampToValueAtTime(volume,start+.008);
    envelope.gain.exponentialRampToValueAtTime(.0001,start+length);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(output);
    source.start(start,0,length);
  }

  function notes(start,pitches,spacing=.067){
    pitches.forEach((pitch,i)=>tone(start+i*spacing,.23,pitch,pitch,'sine',.10));
  }

  function play(kind,step=0){
    if (!context || !output || !noise || muted) return;
    const start=context.currentTime+.008;
    switch(kind){
      case 'pop':
        puff(start,.13,1100,'lowpass',.30);
        tone(start,.14,205,51,'triangle',.23);
        notes(start+.075,[659,880,1175,1568],.05);
        break;
      case 'oops':
        tone(start,.34,680,208,'triangle',.13);
        break;
      case 'clack':
        puff(start,.08,1450,'bandpass',.36);
        tone(start,.10,312,166,'triangle',.17);
        break;
      case 'wake':
        notes(start,[392,587,784]);
        break;
      case 0:
        if(step>=4){tone(start,.17,465,690,'sine',.09);break}
        puff(start,.20,900+step*185,'bandpass',.11);
        tone(start,.26,213+step*88,315+step*142,'triangle',.10);
        break;
      case 1:
        notes(start,[587,784,1047,784].map(p=>p+step*48));
        break;
      case 2:
        tone(start,.20,280+step*65,520+step*100,'triangle');
        notes(start+.12,[740,587],.09);
        break;
      case 3:
        tone(start,.29,320,145+step*34,'sine',.19);
        notes(start+.10,[988,698,1175].slice(0,step+1));
        break;
      case 4:
        puff(start,.22,430+step*140,'lowpass',.23);
        tone(start,.35,102+step*30,274+step*128,'triangle',.16);
        break;
      case 5:
        notes(start,step===2?[932,659,466,311]:[466,659,932],.075);
        break;
      case 6:
        tone(start,.31,132+step*51,96+step*71,'triangle',.23);
        tone(start+.015,.24,265+step*107,195+step*150,'triangle',.08);
        break;
      case 7:
        tone(start,.38,440,738+step*160,'sine',.13);
        tone(start+.04,.29,548,990+step*165,'sine',.10);
        break;
      case 9:
        notes(start,[392+step*49,523+step*65,659+step*82],.055);
        if(step===6)notes(start+.20,[1047,1319,1568],.065);
        break;
      case 8:
        puff(start,.17,1700,'highpass',.08);
        notes(start+.032,[620,790,690,1050].slice(0,step+2),.052);
        break;
    }
  }

  button.addEventListener('click',event=>{
    event.stopPropagation();
    if(event.detail>0)button.blur();
    muted = !muted;
    try { localStorage.setItem('gioconda.magicMuted',String(muted)); } catch {}
    if (!muted) unlock();
    if (output && context) output.gain.setTargetAtTime(muted?0:.54,context.currentTime,.017);
    showState();
    if (!muted) play('wake');
  });
  showState();
  return {unlock,play};
};
